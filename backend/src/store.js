import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import mysql from "mysql2/promise";
import session from "express-session";
import lockfile from "proper-lockfile";
import { config } from "./config.js";
import { legacyPresetProducts, seed } from "./seed.js";
import { lynkPresets } from "./preset-catalog.js";
export const tables = Object.keys(seed);
let db;
let queue = Promise.resolve();
const file = path.join(config.storage, "demo-data.json");

async function withDemoLock(action) {
  const release = await lockfile.lock(file, {
    realpath: false,
    retries: { retries: 100, minTimeout: 10, maxTimeout: 100 },
  });
  try {
    return await action();
  } finally {
    await release();
  }
}

async function readDemo() {
  return JSON.parse(await fs.readFile(file, "utf8"));
}

async function writeDemo(snapshot) {
  const temporaryFile = `${file}.${process.pid}.${randomUUID()}.tmp`;
  try {
    await fs.writeFile(temporaryFile, JSON.stringify(snapshot, null, 2), {
      mode: 0o600,
    });
    await fs.rename(temporaryFile, file);
  } finally {
    await fs.rm(temporaryFile, { force: true });
  }
}

// Each write merges into the latest committed file under a cross-process lock.
// The CLI and the running server must never persist separate stale snapshots.
function mutateDemo(change) {
  const operation = queue
    .catch(() => {})
    .then(() =>
      withDemoLock(async () => {
        const snapshot = await readDemo();
        change(snapshot);
        await writeDemo(snapshot);
      }),
    );
  queue = operation;
  return operation;
}

async function latestDemo() {
  await queue.catch(() => {});
  return readDemo();
}

export async function initStore() {
  await fs.mkdir(config.storage, { recursive: true, mode: 0o700 });
  if (config.driver === "mysql") {
    db = mysql.createPool({
      host: process.env.DB_HOST || "127.0.0.1",
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME || "evarti_store_v2",
      connectionLimit: 10,
    });
    await db.query("SELECT 1");
  } else if (config.driver === "demo" && !config.production) {
    await withDemoLock(async () => {
      try {
        await readDemo();
      } catch (e) {
        if (e.code !== "ENOENT") throw e;
        await writeDemo(seed);
      }
    });
  } else throw Error("DATA_DRIVER harus demo atau mysql.");
}
function assertTable(t) {
  if (!tables.includes(t)) throw Error("Invalid table");
}
export async function all(t) {
  assertTable(t);
  if (db) {
    const [rows] = await db.query(
      `SELECT data FROM \`${t}\` ORDER BY created_at`,
    );
    return rows.map((r) =>
      typeof r.data === "string" ? JSON.parse(r.data) : r.data,
    );
  }
  const snapshot = await latestDemo();
  return snapshot[t] || [];
}
export async function get(t, id) {
  assertTable(t);
  if (db) {
    const [r] = await db.execute(`SELECT data FROM \`${t}\` WHERE id=?`, [id]);
    return r[0]
      ? typeof r[0].data === "string"
        ? JSON.parse(r[0].data)
        : r[0].data
      : undefined;
  }
  const snapshot = await latestDemo();
  return (snapshot[t] || []).find((x) => x.id === id);
}
export async function put(t, item) {
  assertTable(t);
  if (db) {
    await db.execute(
      `INSERT INTO \`${t}\` (id,data) VALUES (?,?) ON DUPLICATE KEY UPDATE data=VALUES(data)`,
      [item.id, JSON.stringify(item)],
    );
  } else {
    const savedItem = structuredClone(item);
    await mutateDemo((snapshot) => {
      const rows = (snapshot[t] ||= []);
      const i = rows.findIndex((x) => x.id === savedItem.id);
      if (i < 0) rows.push(savedItem);
      else rows[i] = savedItem;
    });
  }
  return item;
}
export async function remove(t, id) {
  assertTable(t);
  if (db) await db.execute(`DELETE FROM \`${t}\` WHERE id=?`, [id]);
  else {
    await mutateDemo((snapshot) => {
      snapshot[t] = (snapshot[t] || []).filter((x) => x.id !== id);
    });
  }
}
function isUneditedPresetSample(product, sample) {
  return product?.active === true && !product.filePath &&
    Object.entries(sample).every(([key, value]) => key === "createdAt" || product[key] === value);
}

export async function importPresetCatalog() {
  const changes = { added: 0, archivedSamples: 0 };
  if (!db) {
    await mutateDemo((snapshot) => {
      const products = snapshot.products;
      for (const preset of lynkPresets) {
        if (!products.some((row) => row.id === preset.id)) {
          products.push(preset);
          changes.added++;
        }
      }
      for (const sample of legacyPresetProducts) {
        const product = products.find((row) => row.id === sample.id);
        if (isUneditedPresetSample(product, sample)) {
          product.active = false;
          changes.archivedSamples++;
        }
      }
    });
    return changes;
  }
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    for (const preset of lynkPresets) {
      const [result] = await connection.execute(
        "INSERT IGNORE INTO products (id, data) VALUES (?, ?)",
        [preset.id, JSON.stringify(preset)],
      );
      changes.added += result.affectedRows;
    }
    for (const sample of legacyPresetProducts) {
      const [[row]] = await connection.execute(
        "SELECT data FROM products WHERE id=? FOR UPDATE",
        [sample.id],
      );
      const product = typeof row?.data === "string" ? JSON.parse(row.data) : row?.data;
      if (isUneditedPresetSample(product, sample)) {
        await connection.execute("UPDATE products SET data=? WHERE id=?", [
          JSON.stringify({ ...product, active: false }), sample.id,
        ]);
        changes.archivedSamples++;
      }
    }
    await connection.commit();
    return changes;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
export async function closeStore() {
  await queue.catch(() => {});
  if (db) await db.end();
}
export class SessionStore extends session.Store {
  get(id, cb) {
    get("admin_sessions", id)
      .then((r) => cb(null, r && r.expires > Date.now() ? r.session : null))
      .catch(cb);
  }
  set(id, s, cb = () => {}) {
    put("admin_sessions", { id, session: s, expires: Date.now() + 30 * 60e3 })
      .then(() => cb())
      .catch(cb);
  }
  destroy(id, cb = () => {}) {
    remove("admin_sessions", id)
      .then(() => cb())
      .catch(cb);
  }
  touch(id, s, cb = () => {}) {
    this.set(id, s, cb);
  }
}
