import { Database } from "bun:sqlite";

const db = new Database("quiz.db", { create: true });

// Aktifkan fitur Foreign Key di SQLite
db.run("PRAGMA foreign_keys = ON;");

// 1. Buat Tabel Users
db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user'
  )
`);

// 2. Buat Tabel Categories (Kategori harus dibuat duluan)
db.run(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    description TEXT
  )
`);

// 3. Buat Tabel Questions (Dengan Category & Image)
db.run(`
  CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id INTEGER,
    question TEXT NOT NULL,
    image_url TEXT,
    answer TEXT NOT NULL,
    FOREIGN KEY (category_id) REFERENCES categories (id)
  )
`);

// 4. Buat Tabel Options
db.run(`
  CREATE TABLE IF NOT EXISTS options (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    question_id INTEGER,
    option_text TEXT NOT NULL,
    FOREIGN KEY (question_id) REFERENCES questions (id) ON DELETE CASCADE
  )
`);

// 5. Buat Tabel Results
db.run(`
  CREATE TABLE IF NOT EXISTS results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    score INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id)
  )
`);

export default db;