require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mysql = require('mysql2/promise');
const { rateLimit } = require('express-rate-limit');

// ======================================================
// Setup
// ======================================================
if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing. Add it to your .env file.');
  process.exit(1);
}

const PORT = Number(process.env.PORT || 3000);
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
if (!ALLOWED_ORIGINS.length) console.warn('ALLOWED_ORIGINS is not set, so any website can call this API.');

const app = express();
// Railway terminates HTTPS at its reverse proxy.
if (process.env.RAILWAY_SERVICE_ID) app.set('trust proxy', 1);
const publicDir = path.join(__dirname, 'public');
app.use(cors(ALLOWED_ORIGINS.length ? { origin: ALLOWED_ORIGINS } : {}));
app.use(express.json({ limit: '200kb' }));

/*const db = mysql.createPool({
  host: process.env.DB_HOST || process.env.MYSQLHOST || 'localhost',
  port: Number(process.env.DB_PORT || process.env.MYSQLPORT || 3307),
  user: process.env.DB_USER || process.env.MYSQLUSER || 'root',
  password: process.env.DB_PASSWORD ?? process.env.MYSQLPASSWORD,
  database: process.env.DB_NAME || process.env.MYSQLDATABASE || 'codeloop',
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,
});*/

const db = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    ...(process.env.DB_SERVER_PUBLIC_KEY
        ? {
            serverPublicKey:
                process.env.DB_SERVER_PUBLIC_KEY.replace(/\\n/g, "\n")
        }
        : {}),

    ssl: process.env.DB_SSL_CA
        ? {
            ca: process.env.DB_SSL_CA.replace(/\\n/g, "\n"),
            rejectUnauthorized: true
        }
        : undefined,

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Preserve compatibility with any code using pool
const pool = db;

// ======================================================
// Helpers
// ======================================================
const MODES = ['Online', 'Offline', 'Hybrid'];

const clean = value => String(value ?? '').trim();
const optional = (value, max) => clean(value).slice(0, max) || null;
const isEmail = value => /^\S+@\S+\.\S+$/.test(value);
const isHttps = value => !value || /^https:\/\//.test(value);
const isId = value => Number.isInteger(Number(value)) && Number(value) > 0;
const fail = (res, status, message) => res.status(status).json({ error: message });
const signToken = id => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// Wraps a route so any unexpected error becomes a clean JSON reply
const handle = fn => (req, res) =>
  fn(req, res).catch(err => {
    console.error(err);
    fail(res, 500, 'Server error');
  });

const limiter = (minutes, max, message) =>
  rateLimit({ windowMs: minutes * 60 * 1000, max, standardHeaders: true, legacyHeaders: false, message: { error: message } });

const generalLimit = limiter(15, 600, 'Too many requests. Please slow down.');
const loginLimit = limiter(15, 20, 'Too many attempts. Please wait a few minutes.');
const runCodeLimit = limiter(1, 20, 'You are running code too fast. Please wait a minute.');

// Checks the token, then loads the user from the database so role changes apply at once
async function auth(req, res, next) {
  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    const { id } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    const [[user]] = await db.query('SELECT user_id AS id, name, role FROM users WHERE user_id=?', [id]);
    if (!user) throw new Error('Unknown user');
    req.user = user;
    next();
  } catch {
    fail(res, 401, 'Please sign in');
  }
}

app.use('/api', generalLimit);

// ======================================================
// Account: sign up, log in, current user
// ======================================================
app.post('/api/signup', loginLimit, handle(async (req, res) => {
  const name = clean(req.body.name);
  const email = clean(req.body.email).toLowerCase();
  const password = String(req.body.password || '');
  const department = clean(req.body.department);
  const semester = Number(req.body.semester);

  if (!name || name.length > 80 || !isEmail(email) || password.length < 6 || password.length > 72)
    return fail(res, 400, 'Enter name, valid email and a password of 6 to 72 characters.');
  if (!Number.isInteger(semester) || semester < 1 || semester > 8)
    return fail(res, 400, 'Choose a semester from 1 to 8.');

  const [existing] = await db.query('SELECT 1 FROM users WHERE email=?', [email]);
  if (existing.length) return fail(res, 409, 'This email is already registered.');

  const [[dept]] = await db.query('SELECT dept_id FROM departments WHERE name=?', [department]);
  if (!dept) return fail(res, 400, 'Unknown department.');

  const hash = await bcrypt.hash(password, 10);
  let result;
  try {
    // The role is always Student. Seniors and faculty are promoted by an admin in the database.
    [result] = await db.query(
      'INSERT INTO users(name,email,password_hash,dept_id,semester,role) VALUES (?,?,?,?,?,?)',
      [name, email, hash, dept.dept_id, semester, 'Student']);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return fail(res, 409, 'This email is already registered.');
    throw err;
  }

  const user = { id: result.insertId, name, email, role: 'Student', department, semester };
  res.json({ token: signToken(user.id), user });
}));

app.post('/api/login', loginLimit, handle(async (req, res) => {
  const email = clean(req.body.email).toLowerCase();
  const password = String(req.body.password || '');

  const [[row]] = await db.query(
    `SELECT u.*, d.name AS department
     FROM users u JOIN departments d USING(dept_id)
     WHERE email=?`, [email]);

  if (!row || !(await bcrypt.compare(password, row.password_hash)))
    return fail(res, 401, 'Wrong email or password.');

  const user = { id: row.user_id, name: row.name, email: row.email, role: row.role, department: row.department, semester: row.semester };
  res.json({ token: signToken(user.id), user });
}));

app.get('/api/me', auth, handle(async (req, res) => {
  const [[user]] = await db.query(
    `SELECT u.user_id AS id, u.name, u.email, u.role, u.semester, d.name AS department
     FROM users u JOIN departments d USING(dept_id)
     WHERE u.user_id=?`, [req.user.id]);
  if (!user) return fail(res, 401, 'Please sign in');
  res.json({ user });
}));

// ======================================================
// Lessons and progress (lesson text lives in the page)
// ======================================================
app.get('/api/progress', auth, handle(async (req, res) => {
  const [rows] = await db.query(
    `SELECT g.name AS lang, l.seq_no AS seq
     FROM lesson_progress p
     JOIN lessons l USING(lesson_id)
     JOIN languages g USING(lang_id)
     WHERE p.user_id=?`, [req.user.id]);
  res.json(rows);
}));

app.post('/api/progress', auth, handle(async (req, res) => {
  const seq = req.body.seq;
  const title = clean(req.body.title).slice(0, 120);

  const [[language]] = await db.query('SELECT lang_id FROM languages WHERE name=?', [clean(req.body.lang)]);
  if (!language || !Number.isInteger(seq) || seq < 0 || seq > 499) return fail(res, 400, 'Bad lesson');

  // IGNORE: an existing lesson is never renamed by a student
  await db.query(
    `INSERT IGNORE INTO lessons(lang_id,seq_no,title,content,example_code,practice) VALUES (?,?,?,?,?,?)`,
    [language.lang_id, seq, title || 'Lesson ' + (seq + 1), '', '', '']);

  const [[lesson]] = await db.query('SELECT lesson_id FROM lessons WHERE lang_id=? AND seq_no=?', [language.lang_id, seq]);
  await db.query('INSERT IGNORE INTO lesson_progress(user_id,lesson_id) VALUES (?,?)', [req.user.id, lesson.lesson_id]);
  res.json({ ok: true });
}));

app.get('/api/languages/:lang/lessons', auth, handle(async (req, res) => {
  const [lessons] = await db.query(
    `SELECT l.lesson_id, l.seq_no, l.title, l.content, l.example_code, l.practice, l.check_regex, s.name AS section
     FROM lessons l
     JOIN languages g USING(lang_id)
     LEFT JOIN sections s USING(section_id)
     WHERE g.name=?
     ORDER BY l.seq_no`, [req.params.lang]);

  const [done] = await db.query(
    `SELECT p.lesson_id
     FROM lesson_progress p
     JOIN lessons l USING(lesson_id)
     JOIN languages g USING(lang_id)
     WHERE p.user_id=? AND g.name=?`, [req.user.id, req.params.lang]);

  res.json({ lessons, completed: done.map(row => row.lesson_id) });
}));

app.post('/api/lessons/:id/complete', auth, handle(async (req, res) => {
  if (!isId(req.params.id)) return fail(res, 400, 'Bad lesson');
  const [[lesson]] = await db.query('SELECT 1 AS ok FROM lessons WHERE lesson_id=?', [req.params.id]);
  if (!lesson) return fail(res, 404, 'Lesson not found');

  await db.query('INSERT IGNORE INTO lesson_progress(user_id,lesson_id) VALUES (?,?)', [req.user.id, req.params.id]);
  res.json({ ok: true });
}));

// ======================================================
// Projects
// ======================================================
app.get('/api/projects', auth, handle(async (req, res) => {
  const search = `%${clean(req.query.q)}%`;
  const dept = clean(req.query.dept) || null;

  const [rows] = await db.query(
    `SELECT p.*, u.name AS author, d.name AS department, u.semester, GROUP_CONCAT(t.name) AS tags
     FROM projects p
     JOIN users u USING(user_id)
     JOIN departments d USING(dept_id)
     LEFT JOIN project_tags pt USING(project_id)
     LEFT JOIN tags t USING(tag_id)
     WHERE (p.title LIKE ? OR p.description LIKE ? OR p.subject LIKE ?)
       AND (? IS NULL OR d.name = ?)
     GROUP BY p.project_id
     ORDER BY p.created_at DESC`, [search, search, search, dept, dept]);
  res.json(rows);
}));

app.post('/api/projects', auth, handle(async (req, res) => {
  const b = req.body;
  const title = clean(b.title);
  const description = clean(b.description);
  const codeText = b.code_text == null ? null : String(b.code_text);

  if (!title || !description) return fail(res, 400, 'Title and description are required.');
  if (title.length > 150 || description.length > 5000) return fail(res, 400, 'Title or description is too long.');
  if (!isHttps(clean(b.link))) return fail(res, 400, 'The link must start with https://');
  if (codeText && codeText.length > 81920) return fail(res, 400, 'File is larger than 80 KB.');

  const tags = [...new Set(clean(b.tags).split(',').map(t => t.trim().toLowerCase().slice(0, 30)).filter(Boolean))].slice(0, 10);

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction(); // the project and its tags are saved together
    const [project] = await conn.query(
      `INSERT INTO projects(user_id,title,description,link,code_name,code_text,division,subject,project_type,guide,team_members)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      [req.user.id, title, description, optional(b.link, 500), optional(b.code_name, 100), codeText,
       optional(b.division, 100), optional(b.subject, 100), optional(b.project_type, 100), optional(b.guide, 100), optional(b.team_members, 300)]);

    for (const name of tags) {
      await conn.query('INSERT IGNORE INTO tags(name) VALUES (?)', [name]);
      const [[tag]] = await conn.query('SELECT tag_id FROM tags WHERE name=?', [name]);
      await conn.query('INSERT IGNORE INTO project_tags VALUES (?,?)', [project.insertId, tag.tag_id]);
    }

    await conn.commit();
    res.json({ id: project.insertId });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}));

app.delete('/api/projects/:id', auth, handle(async (req, res) => {
  if (!isId(req.params.id)) return fail(res, 400, 'Bad project');
  // Only the owner can delete
  const [result] = await db.query('DELETE FROM projects WHERE project_id=? AND user_id=?', [req.params.id, req.user.id]);
  res.status(result.affectedRows ? 200 : 403).json({ ok: !!result.affectedRows });
}));

// ======================================================
// Doubt forum
// ======================================================
app.get('/api/doubts', auth, handle(async (req, res) => {
  const onlyGuidance = req.query.guidance === '1';

  const [doubts] = await db.query(
    `SELECT q.*, u.name, u.role, d.name AS department, u.semester
     FROM doubts q
     JOIN users u USING(user_id)
     JOIN departments d USING(dept_id)
     ${onlyGuidance ? 'WHERE q.wants_guidance=1' : ''}
     ORDER BY q.created_at DESC`);

  let replies = [];
  if (doubts.length) {
    [replies] = await db.query(
      `SELECT r.*, u.name, u.role, d.name AS department, u.semester
       FROM replies r
       JOIN users u USING(user_id)
       JOIN departments d USING(dept_id)
       WHERE r.doubt_id IN (?)
       ORDER BY r.created_at`, [doubts.map(q => q.doubt_id)]);
  }

  doubts.forEach(q => { q.replies = replies.filter(r => r.doubt_id === q.doubt_id); });
  res.json(doubts);
}));

app.post('/api/doubts', auth, handle(async (req, res) => {
  const title = clean(req.body.title);
  const body = clean(req.body.body);
  if (!title || !body) return fail(res, 400, 'Add a title and details.');
  if (title.length > 150 || body.length > 5000) return fail(res, 400, 'Title or details are too long.');

  const [result] = await db.query(
    'INSERT INTO doubts(user_id,title,body,topic,wants_guidance) VALUES (?,?,?,?,?)',
    [req.user.id, title, body, optional(req.body.topic, 50), !!req.body.wants_guidance]);
  res.json({ id: result.insertId });
}));

app.post('/api/doubts/:id/replies', auth, handle(async (req, res) => {
  const offered = !!req.body.offered_guidance;
  const body = clean(req.body.body);

  if (!isId(req.params.id)) return fail(res, 400, 'Bad doubt');
  if (offered && req.user.role === 'Student') return fail(res, 403, 'Only seniors and faculty can offer guidance.');
  if (!offered && !body) return fail(res, 400, 'Write an answer.');
  if (body.length > 3000) return fail(res, 400, 'Your answer is too long.');

  const [[doubt]] = await db.query('SELECT 1 AS ok FROM doubts WHERE doubt_id=?', [req.params.id]);
  if (!doubt) return fail(res, 404, 'Doubt not found');

  await db.query(
    'INSERT INTO replies(doubt_id,user_id,body,offered_guidance) VALUES (?,?,?,?)',
    [req.params.id, req.user.id, body || 'I can guide you on this. Let’s connect.', offered]);
  res.json({ ok: true });
}));

// ======================================================
// Hackathon alerts
// ======================================================
app.get('/api/hackathons', auth, handle(async (req, res) => {
  const [rows] = await db.query(
    `SELECT h.*, u.name AS shared_by, DATEDIFF(h.event_date, CURDATE()) AS days_left
     FROM hackathons h JOIN users u USING(user_id)
     WHERE h.event_date >= CURDATE()
     ORDER BY h.event_date`);
  res.json(rows);
}));

app.post('/api/hackathons', auth, handle(async (req, res) => {
  const name = clean(req.body.name);
  const date = clean(req.body.event_date);
  const link = clean(req.body.link);
  const mode = MODES.includes(req.body.mode) ? req.body.mode : 'Online';

  if (!name || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail(res, 400, 'Add a name and a date.');
  if (name.length > 150) return fail(res, 400, 'The name is too long.');
  if (!isHttps(link)) return fail(res, 400, 'The link must start with https://');

  await db.query(
    'INSERT INTO hackathons(user_id,name,event_date,link,mode,city) VALUES (?,?,?,?,?,?)',
    [req.user.id, name, date, link || null, mode, optional(req.body.city, 100)]);
  res.json({ ok: true });
}));

// ======================================================
// Reference books
// ======================================================
app.get('/api/books', auth, handle(async (req, res) => {
  const [rows] = await db.query(
    'SELECT b.*, g.name AS language FROM books b JOIN languages g USING(lang_id) ORDER BY g.name');
  res.json(rows);
}));

// ======================================================
// Run C code (needs run-c-route.js and Docker)
// ======================================================
const runCFile = path.join(__dirname, 'run-c-route.js');
if (fs.existsSync(runCFile) && process.env.ENABLE_C_RUNNER !== 'false' && (!process.env.RAILWAY_SERVICE_ID || process.env.ENABLE_C_RUNNER === 'true')) {
  app.use('/api/run-c', runCodeLimit);
  app.use('/api', require(runCFile)(auth));
} else {
  console.warn('C runner unavailable or disabled. Docker is required.');
  app.post('/api/run-c', auth, (req, res) => fail(res, 503, 'C compiler is unavailable on this deployment.'));
}

// ======================================================
// Fallbacks: unknown route and bad requests always answer in JSON
// ======================================================
app.use('/api', (req, res) => fail(res, 404, 'Not found'));
// Serve only frontend files, never backend source or secrets.
app.use(express.static(publicDir));
app.get('/', (req, res, next) => res.sendFile(path.join(publicDir, 'index.html'), err => { if (err) next(err); }));
app.use((err, req, res, next) => fail(res, err.status === 413 ? 413 : 400, err.status === 413 ? 'Request is too large.' : 'Invalid request.'));

app.listen(PORT, '0.0.0.0', () => console.log('CodeLoop running on port ' + PORT));
