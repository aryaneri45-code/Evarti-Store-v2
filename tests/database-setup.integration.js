// Integration test: point MYSQL_TEST_SOCKET at an isolated MySQL 8 instance.
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import mysql from "mysql2/promise";
import { initializeDatabase } from "../scripts/init-db.js";
const socketPath = process.env.MYSQL_TEST_SOCKET;
if (!socketPath)
  throw new Error("Set MYSQL_TEST_SOCKET to an isolated test MySQL instance.");
const connection = {
  socketPath,
  user: process.env.MYSQL_TEST_USER || "root",
  password: process.env.MYSQL_TEST_PASSWORD || "",
};
const name = "evarti_setup_test_" + randomBytes(6).toString("hex");
const schemaName = name + "_schema";
const sqlName = name + "_sql";
const db = await mysql.createConnection(connection);
const run = promisify(execFile);
try {
  const first = await initializeDatabase({ connection, name });
  assert.equal(first.tables, 11);
  const [products] = await db.query(
    `SELECT COUNT(*) AS count FROM \`${name}\`.products`,
  );
  assert.equal(products[0].count, 42);
  const [schemas] = await db.execute(
    "SELECT DEFAULT_CHARACTER_SET_NAME AS charset FROM information_schema.SCHEMATA WHERE SCHEMA_NAME=?",
    [name],
  );
  assert.equal(schemas[0].charset, "utf8mb4");
  await db.execute(
    `UPDATE \`${name}\`.products SET data=JSON_SET(data,'$.price',12345) WHERE id=?`,
    ["olive-preset"],
  );
  const cli = await run(
    process.execPath,
    [
      "scripts/init-db.js",
      "--socket=" + socketPath,
      "--user=" + connection.user,
    ],
    {
      env: {
        ...process.env,
        DB_NAME: name,
        DB_SETUP_PASSWORD: connection.password,
      },
    },
  );
  assert.match(cli.stdout, /11 tabel/);
  const [[product]] = await db.query(
    `SELECT data FROM \`${name}\`.products WHERE id='olive-preset'`,
  );
  assert.equal(
    (typeof product.data === "string" ? JSON.parse(product.data) : product.data)
      .price,
    12345,
  );
  const [[count]] = await db.query(
    `SELECT COUNT(*) AS count FROM \`${name}\`.products`,
  );
  assert.equal(count.count, 42);
  console.log(
    "PASS: create database, 11 tables, seed, utf8mb4, CLI rerun preserves existing data.",
  );

  await db.query(`CREATE DATABASE \`${schemaName}\``);
  await initializeDatabase({
    connection,
    name: schemaName,
    schemaOnly: true,
    skipCreate: true,
  });
  const [[empty]] = await db.query(
    `SELECT COUNT(*) AS count FROM \`${schemaName}\`.products`,
  );
  assert.equal(empty.count, 0);
  console.log("PASS: schema-only and existing-database options.");

  const sql = (
    await fs.readFile("backend/database/create-database.sql", "utf8")
  ).replaceAll("evarti_store_v2", sqlName);
  for (let repeat = 0; repeat < 2; repeat++)
    for (const statement of sql
      .replace(/^--.*$/gm, "")
      .split(";")
      .map((s) => s.trim())
      .filter(Boolean))
      await db.query(statement);
  const [tables] = await db.query(`SHOW TABLES FROM \`${sqlName}\``);
  assert.equal(tables.length, 11);
  console.log("PASS: standalone SQL runs twice without destructive changes.");
  await assert.rejects(
    () =>
      initializeDatabase({ connection, name: "invalid;DROP DATABASE mysql" }),
    /DB_NAME/,
  );
  console.log("PASS: invalid database names rejected.");
} finally {
  for (const database of [name, schemaName, sqlName])
    await db.query(`DROP DATABASE IF EXISTS \`${database}\``);
  await db.end();
}
