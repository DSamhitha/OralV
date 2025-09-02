// backend/src/db.js
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');

const DB_DIR = path.join(__dirname, '..', '..', 'data');
const DB_PATH = path.join(DB_DIR, 'oralvis.sqlite');
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });

// Create the database connection (ensure the variable is named `db`)
const db = new sqlite3.Database(DB_PATH);

// Promise helpers
const run = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve({ id: this.lastID, changes: this.changes });
    });
  });

const get = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => (err ? reject(err) : resolve(row)));
  });

const all = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => (err ? reject(err) : resolve(rows)));
  });

// Initialize schema & seed users
async function init() {
  await run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('Technician','Dentist'))
  );`);

  await run(`CREATE TABLE IF NOT EXISTS scans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patientName TEXT NOT NULL,
    patientId TEXT NOT NULL,
    scanType TEXT NOT NULL,
    region TEXT NOT NULL,
    imageUrl TEXT NOT NULL,
    uploadDate TEXT NOT NULL,
    uploaderUserId INTEGER,
    FOREIGN KEY(uploaderUserId) REFERENCES users(id)
  );`);

  const row = await get('SELECT COUNT(*) AS c FROM users');
  if (!row || row.c === 0) {
    const bcrypt = require('bcryptjs');
    const salt = await bcrypt.genSalt(10);
    const techHash = await bcrypt.hash('tech1234', salt);
    const dentHash = await bcrypt.hash('dent1234', salt);

    await run('INSERT INTO users (email, password, role) VALUES (?,?,?)', [
      'tech@oralvis.com', techHash, 'Technician'
    ]);
    await run('INSERT INTO users (email, password, role) VALUES (?,?,?)', [
      'dentist@oralvis.com', dentHash, 'Dentist'
    ]);

    console.log('\nSeeded users:');
    console.log('  Technician  tech@oralvis.com / tech1234');
    console.log('  Dentist     dentist@oralvis.com / dent1234\n');
  }
}

module.exports = { db, run, get, all, init };
