-- CodeLoop database (MySQL 8). Run:  mysql -u root -p < schema.sql
CREATE DATABASE IF NOT EXISTS codeloop;
USE codeloop;

CREATE TABLE departments (
  dept_id   INT AUTO_INCREMENT PRIMARY KEY,
  name      VARCHAR(40) NOT NULL UNIQUE
);

CREATE TABLE users (
  user_id       INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(80)  NOT NULL,
  email         VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  dept_id       INT NOT NULL,
  semester      TINYINT NOT NULL CHECK (semester BETWEEN 1 AND 8),
  role          ENUM('Student','Senior','Faculty') NOT NULL DEFAULT 'Student',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (dept_id) REFERENCES departments(dept_id)
);

-- Tutorials
CREATE TABLE languages (
  lang_id INT AUTO_INCREMENT PRIMARY KEY,
  name    VARCHAR(30) NOT NULL UNIQUE          -- JavaScript, C
);

CREATE TABLE sections (
  section_id INT AUTO_INCREMENT PRIMARY KEY,
  lang_id    INT NOT NULL,
  name       VARCHAR(60) NOT NULL,
  seq_no     INT NOT NULL,
  FOREIGN KEY (lang_id) REFERENCES languages(lang_id)
);

CREATE TABLE lessons (
  lesson_id    INT AUTO_INCREMENT PRIMARY KEY,
  lang_id      INT NOT NULL,
  section_id   INT NULL,
  seq_no       INT NOT NULL,                   -- order inside the language
  title        VARCHAR(80) NOT NULL,
  content      TEXT NOT NULL,
  example_code TEXT NOT NULL,
  practice     VARCHAR(255) NOT NULL,
  check_regex  VARCHAR(255) NULL,              -- pattern used by "Check my code"
  UNIQUE (lang_id, seq_no),
  FOREIGN KEY (lang_id)    REFERENCES languages(lang_id),
  FOREIGN KEY (section_id) REFERENCES sections(section_id)
);

-- M:N  users <-> lessons
CREATE TABLE lesson_progress (
  user_id      INT NOT NULL,
  lesson_id    INT NOT NULL,
  completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, lesson_id),
  FOREIGN KEY (user_id)   REFERENCES users(user_id)     ON DELETE CASCADE,
  FOREIGN KEY (lesson_id) REFERENCES lessons(lesson_id) ON DELETE CASCADE
);

-- Project archive
CREATE TABLE projects (
  project_id   INT AUTO_INCREMENT PRIMARY KEY,
  user_id      INT NOT NULL,
  title        VARCHAR(120) NOT NULL,
  description  TEXT NOT NULL,
  link         VARCHAR(255) NULL,
  code_name    VARCHAR(120) NULL,
  code_text    MEDIUMTEXT NULL,                -- uploaded file, max 80 KB
  division     VARCHAR(10),
  subject      VARCHAR(80),
  project_type ENUM('Mini project','Lab project','Hackathon','Personal project','Final year project'),
  guide        VARCHAR(80),
  team_members VARCHAR(255),
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE tags (
  tag_id INT AUTO_INCREMENT PRIMARY KEY,
  name   VARCHAR(30) NOT NULL UNIQUE
);

-- M:N  projects <-> tags
CREATE TABLE project_tags (
  project_id INT NOT NULL,
  tag_id     INT NOT NULL,
  PRIMARY KEY (project_id, tag_id),
  FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE,
  FOREIGN KEY (tag_id)     REFERENCES tags(tag_id)         ON DELETE CASCADE
);

-- Doubt forum
CREATE TABLE doubts (
  doubt_id       INT AUTO_INCREMENT PRIMARY KEY,
  user_id        INT NOT NULL,
  title          VARCHAR(150) NOT NULL,
  body           TEXT NOT NULL,
  topic          ENUM('JavaScript','C','Web','DSA','Projects','Career','Other') NOT NULL,
  wants_guidance BOOLEAN NOT NULL DEFAULT FALSE,
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE replies (
  reply_id        INT AUTO_INCREMENT PRIMARY KEY,
  doubt_id        INT NOT NULL,
  user_id         INT NOT NULL,
  body            TEXT NOT NULL,
  offered_guidance BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (doubt_id) REFERENCES doubts(doubt_id) ON DELETE CASCADE,
  FOREIGN KEY (user_id)  REFERENCES users(user_id)   ON DELETE CASCADE
);

-- Hackathon alerts and reference books
CREATE TABLE hackathons (
  hack_id    INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  name       VARCHAR(120) NOT NULL,
  event_date DATE NOT NULL,
  link       VARCHAR(255),
  mode       ENUM('Online','Offline','Hybrid') NOT NULL,
  city       VARCHAR(80),
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE books (
  book_id     INT AUTO_INCREMENT PRIMARY KEY,
  lang_id     INT NOT NULL,
  title       VARCHAR(120) NOT NULL,
  description VARCHAR(255),
  url         VARCHAR(255),
  FOREIGN KEY (lang_id) REFERENCES languages(lang_id)
);

-- Seed data
INSERT INTO departments(name) VALUES ('CSE'),('ECE'),('EEE'),('Mechanical'),('Civil'),('Other');
INSERT INTO languages(name) VALUES ('JavaScript'),('C');
INSERT INTO books(lang_id,title,description,url) VALUES
 (1,'Eloquent JavaScript','Marijn Haverbeke - free online book','https://eloquentjavascript.net'),
 (1,'The Modern JavaScript Tutorial','javascript.info','https://javascript.info'),
 (2,'The C Programming Language','Kernighan & Ritchie',NULL),
 (2,'Let Us C','Yashavant Kanetkar',NULL);
