import bcrypt from "bcrypt";
import { randomUUID } from "node:crypto";
import { initStore, all, put, closeStore } from "../backend/src/store.js";
import { createInterface } from "node:readline/promises";
const rl = createInterface({ input: process.stdin, output: process.stdout });
const email = (process.env.ADMIN_EMAIL || (await rl.question("Email admin: ")))
  .trim()
  .toLowerCase();
// Use ADMIN_PASSWORD via stdin/environment in automation. Never write it to a tracked file.
const password =
  process.env.ADMIN_PASSWORD ||
  (await rl.question(
    "Kata sandi (minimal 12 karakter; input terlihat di terminal): ",
  ));
rl.close();
if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 12)
  throw Error("Email tidak valid atau kata sandi kurang dari 12 karakter.");
await initStore();
const existing = (await all("admins")).find((a) => a.email === email);
await put("admins", {
  id: existing?.id || randomUUID(),
  email,
  name: existing?.name || "Kurator Evarti",
  role: existing?.role || "owner",
  active: true,
  passwordHash: await bcrypt.hash(password, 12),
  passwordChangedAt: Date.now(),
});
await closeStore();
console.log("Admin berhasil disimpan.");
