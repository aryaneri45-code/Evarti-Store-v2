import mysql from "mysql2/promise";
import fs from "node:fs/promises";
import path from "node:path";
import { Writable } from "node:stream";
import { createInterface } from "node:readline/promises";
import { pathToFileURL } from "node:url";
import { ROOT } from "../backend/src/config.js";
import { seed } from "../backend/src/seed.js";

const help = `
Buat database, tabel, dan data awal Evarti Store (MySQL 8).

  npm run db:init
  npm run db:init -- --user=root --ask-password
  npm run db:init -- --socket=/var/run/mysqld/mysqld.sock --user=root

Opsi:
  --user=NAMA              Akun MySQL untuk inisialisasi (bukan akun admin toko).
  --ask-password           Minta kata sandi MySQL dengan input tersembunyi.
  --socket=PATH            Gunakan Unix socket, menggantikan DB_HOST/DB_PORT.
  --schema-only            Buat struktur tabel tanpa memasukkan data contoh.
  --skip-create-database   Database sudah dibuat oleh administrator.
  --help                   Tampilkan bantuan ini.

Konfigurasi aplikasi: backend/.env (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME).
Akun setup dapat diatur terpisah lewat DB_SETUP_USER dan DB_SETUP_PASSWORD.
Skrip tidak mengganti data lama, membuat akun MySQL, atau mengubah DATA_DRIVER.
`;

function options(args) {
  const result = { schemaOnly: false, skipCreate: false, askPassword: false };
  for (const arg of args) {
    if (arg === "--schema-only") result.schemaOnly = true;
    else if (arg === "--skip-create-database") result.skipCreate = true;
    else if (arg === "--ask-password") result.askPassword = true;
    else if (arg === "--help") result.help = true;
    else if (arg.startsWith("--user=") && arg.slice(7))
      result.user = arg.slice(7);
    else if (arg.startsWith("--socket=") && arg.slice(9))
      result.socket = arg.slice(9);
    else throw new Error("Opsi tidak dikenal. Gunakan --help.");
  }
  return result;
}

async function passwordPrompt() {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new Error(
      "--ask-password membutuhkan terminal interaktif. Gunakan DB_SETUP_PASSWORD untuk otomasi.",
    );
  }
  // Readline handles editing while its echo is suppressed; no password is logged.
  const mutedOutput = new Writable({
    write(_chunk, _encoding, callback) {
      callback();
    },
  });
  const rl = createInterface({
    input: process.stdin,
    output: mutedOutput,
    terminal: true,
  });
  process.stdout.write("Kata sandi MySQL: ");
  try {
    return await rl.question("");
  } finally {
    rl.close();
    process.stdout.write("\n");
  }
}

export async function initializeDatabase({
  connection,
  name,
  schemaOnly = false,
  skipCreate = false,
}) {
  if (!/^[a-zA-Z0-9_]{1,64}$/.test(name)) {
    throw new Error(
      "DB_NAME harus 1–64 karakter huruf, angka, atau garis bawah.",
    );
  }
  const db = await mysql.createConnection({
    ...connection,
    multipleStatements: false,
  });
  let transaction = false;
  let checked = 0;
  try {
    if (!skipCreate) {
      await db.query(
        `CREATE DATABASE IF NOT EXISTS \`${name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
      );
    }
    await db.query(`USE \`${name}\``);
    const schema = await fs.readFile(
      path.join(ROOT, "backend/database/schema.sql"),
      "utf8",
    );
    for (const statement of schema
      .split(";")
      .map((s) => s.trim())
      .filter(Boolean)) {
      await db.query(statement);
    }
    if (!schemaOnly) {
      await db.beginTransaction();
      transaction = true;
      for (const [table, rows] of Object.entries(seed)) {
        for (const row of rows) {
          await db.execute(
            `INSERT INTO \`${table}\` (id, data) VALUES (?, ?) ON DUPLICATE KEY UPDATE id = id`,
            [row.id, JSON.stringify(row)],
          );
          checked++;
        }
      }
      await db.commit();
      transaction = false;
    }
    return { name, tables: Object.keys(seed).length, checked, schemaOnly };
  } catch (error) {
    if (transaction) await db.rollback().catch(() => {});
    throw error;
  } finally {
    await db.end();
  }
}

export async function main(args = process.argv.slice(2)) {
  const opts = options(args);
  if (opts.help) {
    console.log(help);
    return;
  }
  const name = process.env.DB_NAME || "evarti_store_v2";
  const user = opts.user || process.env.DB_SETUP_USER || process.env.DB_USER;
  if (!user)
    throw new Error("Isi DB_USER di backend/.env atau gunakan --user=NAMA.");
  const port = Number(process.env.DB_PORT || 3306);
  if (!opts.socket && (!Number.isInteger(port) || port < 1 || port > 65535)) {
    throw new Error("DB_PORT harus berupa angka antara 1 dan 65535.");
  }
  const password = opts.askPassword
    ? await passwordPrompt()
    : (process.env.DB_SETUP_PASSWORD ?? process.env.DB_PASSWORD ?? "");
  const connection = {
    user,
    password,
    connectTimeout: 10000,
    ...(opts.socket
      ? { socketPath: opts.socket }
      : { host: process.env.DB_HOST || "127.0.0.1", port }),
  };
  const result = await initializeDatabase({
    connection,
    name,
    schemaOnly: opts.schemaOnly,
    skipCreate: opts.skipCreate,
  });
  console.log(
    `Database ${result.name} siap: ${result.tables} tabel; ${result.schemaOnly ? "tanpa seed" : "seed diperiksa"}. Data lama tetap tersimpan.`,
  );
  console.log(
    "Untuk memakai database ini, isi kredensial aplikasi di backend/.env, atur DATA_DRIVER=mysql, lalu restart server.",
  );
  console.log(
    "Akun admin mode demo tidak dipindahkan otomatis. Setelah beralih ke MySQL, jalankan npm run admin:create.",
  );
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  main().catch((error) => {
    const message =
      {
        ER_ACCESS_DENIED_ERROR:
          "Login MySQL ditolak. Periksa DB_USER/DB_PASSWORD, atau gunakan --user=root --ask-password dengan akun MySQL yang berwenang.",
        ER_DBACCESS_DENIED_ERROR:
          "Akun MySQL tidak berhak mengakses atau membuat database ini. Gunakan akun setup yang berwenang, atau minta administrator membuat database terlebih dahulu.",
        ER_TABLEACCESS_DENIED_ERROR:
          "Akun MySQL tidak memiliki izin membuat tabel atau mengisi data awal.",
        ECONNREFUSED:
          "Tidak bisa terhubung ke MySQL. Pastikan layanan MySQL aktif dan DB_HOST/DB_PORT benar.",
        ENOENT:
          "Unix socket MySQL atau file schema tidak ditemukan. Periksa path yang dipakai.",
      }[error.code] ||
      (error.sql
        ? "Inisialisasi MySQL gagal. Periksa versi MySQL 8 dan izin akun setup."
        : error.message);
    console.error("Gagal: " + message);
    process.exitCode = 1;
  });
}
