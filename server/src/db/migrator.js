const fs = require("node:fs");
const path = require("node:path");

const MIGRATIONS_DIR = path.join(__dirname, "migrations");
const MIGRATION_FILE = /^\d{3}_[\w-]+\.sql$/;

function listMigrations(dir = MIGRATIONS_DIR) {
  return fs
    .readdirSync(dir)
    .filter((file) => MIGRATION_FILE.test(file))
    .sort();
}

/** Aplica, em ordem e cada uma numa transação, as migrações ainda não registadas. */
function migrate(db, dir = MIGRATIONS_DIR) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version     TEXT PRIMARY KEY,
      applied_at  TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  const applied = new Set(db.prepare("SELECT version FROM schema_migrations").pluck().all());
  const pending = listMigrations(dir).filter((file) => !applied.has(file));
  const record = db.prepare("INSERT INTO schema_migrations (version) VALUES (?)");

  for (const file of pending) {
    const sql = fs.readFileSync(path.join(dir, file), "utf8");
    db.transaction(() => {
      db.exec(sql);
      record.run(file);
    })();
  }
  return pending;
}

module.exports = { migrate, listMigrations, MIGRATIONS_DIR };
