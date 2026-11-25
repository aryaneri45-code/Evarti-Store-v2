import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import nodemailer from "nodemailer";
import { config } from "./config.js";
import { all, get, put, remove } from "./store.js";
export const uid = () => crypto.randomUUID();
export const token = () => crypto.randomBytes(32).toString("hex");
export const hash = (s) => crypto.createHash("sha256").update(s).digest("hex");
export const escape = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export async function audit(action, adminId, detail = "") {
  await put("admin_audit_logs", {
    id: uid(),
    action,
    adminId,
    detail,
    createdAt: new Date().toISOString(),
  });
}
export async function sendMail(to, subject, text) {
  if (process.env.SMTP_HOST) {
    const mailer = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_PORT === "465",
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }
        : undefined,
    });
    await mailer.sendMail({ from: process.env.MAIL_FROM, to, subject, text });
    return "sent";
  }
  if (config.production) throw Error("SMTP belum dikonfigurasi.");
  const out = path.join(config.storage, "outbox");
  await fs.mkdir(out, { recursive: true, mode: 0o700 });
  await fs.writeFile(
    path.join(out, uid() + ".json"),
    JSON.stringify(
      { to, subject, text, createdAt: new Date().toISOString() },
      null,
      2,
    ),
    { mode: 0o600 },
  );
  return "preview";
}
export async function notifyAdmin(kind, item) {
  const settings = await get("settings", "site");
  const owners = (await all("admins")).filter(
    (a) => a.active && a.role === "owner",
  );
  const recipient =
    process.env.ADMIN_NOTIFICATION_EMAIL || settings?.email || owners[0]?.email;
  if (!recipient) return "not_configured";
  return sendMail(
    recipient,
    `Pengajuan baru ${item.id} · Evarti Store`,
    `${item.name} mengajukan ${item.serviceName}.\nEmail: ${item.email}\nWhatsApp: ${item.whatsapp}\nTinjau dan konfirmasi manual di ${config.url}/admin#${kind}`,
  );
}
export function imageType(buffer) {
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff)
    return "image/jpeg";
  if (
    buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  )
    return "image/png";
  return null;
}
export async function cleanup() {
  const now = Date.now();
  for (const t of await all("download_tokens"))
    if (t.expires < now) await remove("download_tokens", t.id);
  for (const s of await all("admin_sessions"))
    if (s.expires < now) await remove("admin_sessions", s.id);
}
export async function deliverOrder(order) {
  // Existing paid-order delivery is safe to retry; old tokens are revoked on resend.
  for (const t of await all("download_tokens"))
    if (t.orderId === order.id) await remove("download_tokens", t.id);
  const links = [];
  for (const item of order.items) {
    const raw = token();
    await put("download_tokens", {
      id: hash(raw),
      orderId: order.id,
      productId: item.id,
      expires: Date.now() + 48 * 3600e3,
      uses: 0,
      maxUses: 3,
    });
    links.push(`${item.name}\n${config.url}/api/downloads/${raw}`);
  }
  const mode = await sendMail(
    order.email,
    `Tautan unduhan pesanan ${order.id} · Evarti Store`,
    `Halo ${order.name},\n\nTerima kasih sudah meracik cerita bersama Evarti.\n\n${links.join("\n\n")}\n\nTautan berlaku 48 jam, maksimal 3 unduhan per produk. Simpan file di perangkatmu.\nButuh tautan baru? ${config.url}/kirim-ulang-tautan.html\n\nWeaving stories into your life.`,
  );
  order.emailStatus = mode === "sent" ? "sent" : "preview";
  order.emailSentAt = new Date().toISOString();
  await put("orders", order);
  return order;
}
export async function createPayment(order) {
  if (!config.midtransKey) return null;
  const host = config.midtransProduction
    ? "https://app.midtrans.com"
    : "https://app.sandbox.midtrans.com";
  const response = await fetch(host + "/snap/v1/transactions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization:
        "Basic " + Buffer.from(config.midtransKey + ":").toString("base64"),
    },
    body: JSON.stringify({
      transaction_details: { order_id: order.id, gross_amount: order.total },
      item_details: order.items.map((i) => ({
        id: i.id,
        name: i.name.slice(0, 50),
        price: i.price,
        quantity: 1,
      })),
      customer_details: {
        first_name: order.name,
        email: order.email,
        phone: order.whatsapp,
      },
      callbacks: {
        finish: `${config.url}/pesanan-selesai.html?id=${order.id}&token=${order.accessToken}`,
      },
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok)
    throw Object.assign(
      Error("Pembayaran belum bisa diproses. Coba lagi beberapa saat."),
      { status: 502 },
    );
  return response.json();
}
const locks = new Map();
export async function locked(id, fn) {
  const previous = locks.get(id) || Promise.resolve();
  let release;
  const next = new Promise((r) => (release = r));
  locks.set(id, next);
  await previous;
  try {
    return await fn();
  } finally {
    release();
    if (locks.get(id) === next) locks.delete(id);
  }
}
