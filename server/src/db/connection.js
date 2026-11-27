const fs = require("node:fs");
const path = require("node:path");
const Database = require("better-sqlite3");

function openDatabase(filePath) {
  const inMemory = filePath === ":memory:";
  // Git não versiona pastas vazias: num clone novo `data/` ainda não existe.
  if (!inMemory) fs.mkdirSync(path.dirname(filePath), { recursive: true });

  const db = new Database(filePath);
  if (!inMemory) db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  return db;
}

module.exports = { openDatabase };
