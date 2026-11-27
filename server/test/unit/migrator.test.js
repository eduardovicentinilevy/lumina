const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { openDatabase } = require("../../src/db/connection");
const { migrate, listMigrations } = require("../../src/db/migrator");

test("aplica todas as migrações numa base vazia e regista as versões", () => {
  const db = openDatabase(":memory:");
  const applied = migrate(db);
  assert.deepEqual(applied, listMigrations());

  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type IN ('table','view')").pluck().all();
  for (const name of ["companies", "invoices", "credit_offers", "v_company_invoice_metrics", "schema_migrations"]) {
    assert.ok(tables.includes(name), `faltou ${name}`);
  }
  db.close();
});

test("é idempotente: a segunda execução não aplica nada", () => {
  const db = openDatabase(":memory:");
  migrate(db);
  assert.deepEqual(migrate(db), []);
  db.close();
});

test("aplica só as migrações novas, em ordem", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lumina-migrations-"));
  try {
    fs.writeFileSync(path.join(dir, "001_a.sql"), "CREATE TABLE a (id INTEGER);");
    const db = openDatabase(":memory:");
    assert.deepEqual(migrate(db, dir), ["001_a.sql"]);

    fs.writeFileSync(path.join(dir, "002_b.sql"), "CREATE TABLE b (id INTEGER);");
    fs.writeFileSync(path.join(dir, "notas.txt"), "ignorado");
    assert.deepEqual(migrate(db, dir), ["002_b.sql"]);
    db.close();
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("migração com erro é revertida e não fica registada", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lumina-migrations-"));
  try {
    fs.writeFileSync(path.join(dir, "001_quebrada.sql"), "CREATE TABLE ok (id INTEGER); SELECT * FROM tabela_que_nao_existe;");
    const db = openDatabase(":memory:");
    assert.throws(() => migrate(db, dir));
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").pluck().all();
    assert.ok(!tables.includes("ok"));
    assert.equal(db.prepare("SELECT COUNT(*) FROM schema_migrations").pluck().get(), 0);
    db.close();
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
