require("dotenv/config");
const { bootstrap } = require("../bootstrap");
const { listMigrations } = require("../db/migrator");

const { db, config } = bootstrap({ ...process.env, LOG_LEVEL: "warn" });
const applied = db.prepare("SELECT version, applied_at FROM schema_migrations ORDER BY version").all();

console.log(`Banco: ${config.databasePath}`);
console.log(`Migrações conhecidas: ${listMigrations().length} · aplicadas: ${applied.length}`);
for (const row of applied) console.log(`  ✓ ${row.version}  (${row.applied_at})`);
db.close();
