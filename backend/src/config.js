import "dotenv/config";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";
import path from "node:path";
import crypto from "node:crypto";
export const ROOT = fileURLToPath(new URL("../../", import.meta.url));
dotenv.config({ path: path.join(ROOT, "backend/.env"), quiet: true });
function parseOrigin(value, label) {
  try {
    const url = new URL(value);
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.pathname !== "/" ||
      url.search ||
      url.hash
    )
      throw new Error("Invalid origin");
    return url.origin;
  } catch {
    throw new Error(
      `${label} harus satu alamat HTTP/HTTPS lengkap, misalnya http://localhost:3501. Gunakan ALLOWED_ORIGINS untuk alamat tambahan.`,
    );
  }
}
const port = Number(process.env.PORT || 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535)
  throw new Error("PORT harus berupa angka 1–65535.");
const appUrl = parseOrigin(
  process.env.APP_URL || `http://localhost:${port}`,
  "APP_URL",
);
const allowedOrigins = new Set([
  appUrl,
  ...(process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean)
    .map((value) => parseOrigin(value, "ALLOWED_ORIGINS")),
]);
export const config = {
  production: process.env.NODE_ENV === "production",
  port,
  host: process.env.HOST || "127.0.0.1",
  url: appUrl,
  allowedOrigins,
  driver: process.env.DATA_DRIVER || "demo",
  evartiGoesToEnabled: process.env.EVARTI_GOES_TO_ENABLED === "true",
  secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex"),
  paymentMode: process.env.PAYMENT_MODE || "midtrans",
  midtransKey: process.env.MIDTRANS_SERVER_KEY,
  midtransProduction: process.env.MIDTRANS_PRODUCTION === "true",
  storage: path.resolve(
    process.env.STORAGE_PATH || path.join(ROOT, "backend/storage"),
  ),
};
if (
  config.production &&
  (config.driver !== "mysql" ||
    !process.env.SESSION_SECRET ||
    process.env.SESSION_SECRET.length < 32 ||
    !/^https:\/\//.test(config.url))
)
  throw new Error(
    "Produksi membutuhkan MySQL, APP_URL HTTPS, SESSION_SECRET 32+ karakter.",
  );

if (!["midtrans", "simulation"].includes(config.paymentMode))
  throw new Error("PAYMENT_MODE harus midtrans atau simulation.");
if (config.production && config.paymentMode === "simulation")
  throw new Error(
    "PAYMENT_MODE=simulation hanya boleh digunakan untuk pengembangan lokal.",
  );
