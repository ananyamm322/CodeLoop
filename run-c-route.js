// run-c-route.js
// CodeLoop C compiler: compiles and runs a student's C program inside a locked-down Docker container.
// server.js loads this file automatically and calls it with its `auth` middleware.
//
// Safety: each run gets its own throw-away container with no network, no host files,
// a read-only filesystem, 128 MB of memory, half a CPU, a small process limit,
// a 5 second run limit and capped output. The container is deleted when the run ends.

const { spawn } = require('child_process');
const crypto = require('crypto');
const express = require('express');

const IMAGE = process.env.C_RUNNER_IMAGE || 'codeloop-c';

const LIMITS = {
  maxCode: 50 * 1024,     // bytes of C source
  maxInput: 10 * 1024,    // bytes of scanf input
  maxOutput: 20 * 1024,   // characters of program output
  wallMs: 25 * 1000,      // hard stop for the whole container (compile + run)
  concurrent: 3,          // programs running at the same time
  queue: 10,              // programs allowed to wait; more than this gets "busy"
};

const COMPILE_MARK = '@@CODELOOP_COMPILE_ERROR@@';

// This script runs INSIDE the container. Node sends: "<byte length of code>\n<code><input>".
const SCRIPT = [
  'read n',
  'head -c "$n" > /tmp/main.c',
  'if ! timeout -s KILL 10 gcc -std=gnu11 -O1 -o /tmp/a.out /tmp/main.c -lm 2> /tmp/cc.txt; then',
  `  echo "${COMPILE_MARK}"`,
  '  head -c 6000 /tmp/cc.txt',
  '  exit 0',
  'fi',
  'exec timeout -s KILL 5 /tmp/a.out',
].join('\n');

// ---------- a small queue so a rush of students cannot overload the server ----------
let active = 0;
const waiting = [];
const acquire = () => new Promise((resolve, reject) => {
  if (active < LIMITS.concurrent) { active++; resolve(); }
  else if (waiting.length < LIMITS.queue) waiting.push(resolve);
  else reject(new Error('busy'));
});
const release = () => {
  const next = waiting.shift();
  if (next) next(); else active--;
};

// ---------- run one program in Docker ----------
function runInDocker(code, input) {
  return new Promise(resolve => {
    const name = 'codeloop-' + crypto.randomBytes(6).toString('hex');
    const args = [
      'run', '--rm', '-i', '--name', name,
      '--network', 'none',
      '--memory', '128m', '--memory-swap', '128m',
      '--cpus', '0.5',
      '--pids-limit', '64',
      '--read-only',
      '--tmpfs', '/tmp:rw,exec,nosuid,size=32m',
      '--cap-drop', 'ALL',
      '--security-opt', 'no-new-privileges',
      '--user', '65534:65534',
      '-e', 'HOME=/tmp',
      IMAGE, 'sh', '-c', SCRIPT,
    ];

    let child;
    try {
      child = spawn('docker', args, { stdio: ['pipe', 'pipe', 'pipe'] });
    } catch (err) {
      return resolve({ fatal: err.message });
    }

    let stdout = '', stderr = '', truncated = false, timedOut = false, done = false;
    const killContainer = () => spawn('docker', ['kill', name], { stdio: 'ignore' }).on('error', () => {});
    const wall = setTimeout(() => { timedOut = true; killContainer(); }, LIMITS.wallMs);

    const collect = which => chunk => {
      if (which === 'out') stdout += chunk; else stderr += chunk;
      if (stdout.length > LIMITS.maxOutput || stderr.length > LIMITS.maxOutput) {
        stdout = stdout.slice(0, LIMITS.maxOutput);
        stderr = stderr.slice(0, LIMITS.maxOutput);
        if (!truncated) { truncated = true; killContainer(); }
      }
    };
    child.stdout.setEncoding('utf8').on('data', collect('out'));
    child.stderr.setEncoding('utf8').on('data', collect('err'));

    child.on('error', err => {
      if (done) return;
      done = true; clearTimeout(wall);
      resolve({ fatal: err.code === 'ENOENT' ? 'docker not found' : err.message });
    });
    child.on('close', exitCode => {
      if (done) return;
      done = true; clearTimeout(wall);
      resolve({ exitCode, stdout, stderr, truncated, timedOut });
    });

    child.stdin.on('error', () => {}); // the program may exit before reading all input
    child.stdin.end(Buffer.byteLength(code) + '\n' + code + input);
  });
}

// ---------- turn the raw result into what script.js expects ----------
function shape(r) {
  // 125-127 are Docker's own errors (image missing, daemon off), not the student's program
  if (r.fatal || [125, 126, 127].includes(r.exitCode)) {
    console.error('C runner problem:', r.fatal || r.stderr.trim());
    return { error: 'The C compiler is not available right now. Please tell your faculty.' };
  }

  if (r.stdout.startsWith(COMPILE_MARK)) {
    const text = r.stdout.slice(COMPILE_MARK.length).replace(/\/tmp\/main\.c/g, 'main.c').trim();
    return { compile_error: text || 'The program could not be compiled.' };
  }

  let note = '';
  if (r.timedOut) note = 'Stopped: the program took too long.';
  else if (r.truncated) note = 'Output was cut because it was too long. Check for an endless loop that prints.';
  else if (r.exitCode === 137) note = 'Stopped: the program ran for more than 5 seconds or used too much memory. Check for an endless loop.';
  else if (r.exitCode === 139) note = 'The program crashed (segmentation fault). Check your pointers and array indexes.';
  else if (r.exitCode === 136) note = 'The program crashed (arithmetic error, such as dividing by zero).';
  else if (r.exitCode !== 0) note = 'The program ended with exit code ' + r.exitCode + '.';

  return {
    stdout: r.stdout,
    stderr: [r.stderr.trim(), note].filter(Boolean).join('\n'),
    exit_code: r.exitCode,
  };
}

// ---------- the route ----------
module.exports = function createRunCRoute(auth) {
  const router = express.Router();

  const startup = spawn('docker', ['image', 'inspect', IMAGE], { stdio: 'ignore' });
  let reported = false;
  startup.on('error', () => {
    reported = true;
    console.warn('Docker was not found. Install and start Docker Desktop, or the C Run button will not work.');
  });
  startup.on('close', code => {
    if (reported) return;
    console.log(code === 0
      ? `C compiler ready (Docker image "${IMAGE}").`
      : `C compiler image missing. Build it once with:  docker build -t ${IMAGE} ./c-runner`);
  });

  router.post('/run-c', auth, async (req, res) => {
    const code = req.body.code;
    const input = req.body.input == null ? '' : req.body.input;

    if (typeof code !== 'string' || !code.trim()) return res.status(400).json({ error: 'Write some C code first.' });
    if (typeof input !== 'string') return res.status(400).json({ error: 'Bad program input.' });
    if (Buffer.byteLength(code) > LIMITS.maxCode) return res.status(400).json({ error: 'Your code is too long (limit 50 KB).' });
    if (Buffer.byteLength(input) > LIMITS.maxInput) return res.status(400).json({ error: 'The program input is too long (limit 10 KB).' });

    try {
      await acquire();
    } catch {
      return res.status(503).json({ error: 'Many students are running code right now. Please try again in a few seconds.' });
    }

    try {
      res.json(shape(await runInDocker(code, input)));
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Server error' });
    } finally {
      release();
    }
  });

  return router;
};
