import express from "express";
import helmet from "helmet";
import session from "express-session";
import { rateLimit } from "express-rate-limit";
import multer from "multer";
import bcrypt from "bcrypt";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { ROOT, config } from "./config.js";
import { all, get, put, remove, SessionStore } from "./store.js";
import { presetTypes } from "./preset-catalog.js";
import {
  uid,
  token,
  hash,
  audit,
  sendMail,
  imageType,
  deliverOrder,
  createPayment,
  locked,
  escape,
  notifyAdmin,
} from "./services.js";
export const app = express();
app.disable("x-powered-by");
if (process.env.TRUST_PROXY === "true") app.set("trust proxy", "loopback");
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'"],
        styleSrcAttr: ["'unsafe-inline'"],
        fontSrc: ["'self'"],
        imgSrc: ["'self'", "data:"],
        connectSrc: ["'self'"],
        formAction: ["'self'"],
        upgradeInsecureRequests: config.production ? [] : null,
      },
    },
    crossOriginEmbedderPolicy: false,
  }),
);
app.use(express.json({ limit: "200kb" }));
app.use(
  session({
    name: "evarti.sid",
    secret: config.secret,
    store: new SessionStore(),
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
      httpOnly: true,
      secure: config.production,
      sameSite: "strict",
      maxAge: 30 * 60e3,
    },
  }),
);
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  if (
    !["GET", "HEAD", "OPTIONS"].includes(req.method) &&
    req.path !== "/payments/notification"
  ) {
    const origin = req.get("origin");
    if (!origin || !config.allowedOrigins.has(origin))
      return res
        .status(403)
        .json({ error: "Permintaan tidak diizinkan. Muat ulang halaman." });
  }
  next();
});
const limit = (n, mins = 15) =>
  rateLimit({
    windowMs: mins * 60e3,
    limit: n,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "Terlalu banyak percobaan. Coba lagi nanti." },
  });
app.use("/api", limit(600));
const submitLimit = limit(20),
  loginLimit = limit(10);
const fail = (status, message) => {
  throw Object.assign(Error(message), { status });
};
const parse = (schema, data) => {
  const r = schema.safeParse(data);
  if (!r.success)
    fail(
      400,
      r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "),
    );
  return r.data;
};
const str = z.string().trim().min(1).max(1000),
  email = z
    .email()
    .max(254)
    .transform((v) => v.toLowerCase()),
  phone = z
    .string()
    .regex(/^\+?[\d\s()-]{8,20}$/, "Nomor WhatsApp tidak valid");
const customer = { name: str.max(100), email, whatsapp: phone };
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 30 },
});
const contentTables = [
  "products",
  "booth_events",
  "services",
  "faqs",
];
const currentContent = (table, row) => {
  if (table === "faqs") return row.category !== "Sewa Kamera";
  if (table === "booth_events") return String(row.city || "").trim().toLowerCase() === "yogyakarta";
  return true;
};
const publicContent = (table, row) => {
  if (table === "products") return publicProduct(row);
  if (table === "booth_events") {
    const { cameraIds, rate, ...event } = row;
    return event;
  }
  return row;
};
const externalCheckoutUrl = (p) => p.filePath ? undefined : p.sourceUrl;
const publicProduct = (p) => {
  const { filePath, ...safe } = p;
  return { ...safe, checkoutUrl: externalCheckoutUrl(p) };
};
app.get("/api/health", (_q, r) =>
  r.json({
    status: "ok",
    driver: config.driver,
    mode: config.production ? "production" : "development",
  }),
);
app.get("/api/catalog", async (_q, r) => {
  const result = {};
  for (const t of contentTables) {
    result[t] = t === "booth_events" && !config.evartiGoesToEnabled
      ? []
      : (await all(t))
        .filter((x) => x.active !== false && currentContent(t, x))
        .map((x) => publicContent(t, x));
  }
  result.evartiGoesToEnabled = config.evartiGoesToEnabled;
  const s = await get("settings", "site");
  result.settings = s;
  result.demo = config.driver === "demo";
  result.paymentMode = config.paymentMode;
  result.paymentsEnabled =
    config.paymentMode === "simulation" || Boolean(config.midtransKey);
  r.json(result);
});
app.post("/api/orders", submitLimit, async (req, res) => {
  const body = parse(
    z.object({
      ...customer,
      items: z.array(str.max(128)).min(1).max(20),
      confirmEmail: email,
    }),
    req.body,
  );
  if (body.email !== body.confirmEmail)
    fail(400, "Konfirmasi email harus sama.");
  const items = [];
  for (const id of [...new Set(body.items)]) {
    const p = await get("products", id);
    if (!p || p.active === false) fail(400, "Produk tidak tersedia.");
    if (externalCheckoutUrl(p))
      fail(409, "Pembelian preset ini tersedia melalui Lynk.id.");
    if (config.production && !p.filePath)
      fail(409, "Produk belum siap dijual. Hubungi admin.");
    items.push({ id: p.id, name: p.name, price: p.price });
  }
  const simulated = config.paymentMode === "simulation";
  if (!simulated && !config.midtransKey)
    fail(
      503,
      "Pembayaran belum diaktifkan. Admin perlu mengatur Midtrans sebelum pesanan dapat dibuat.",
    );
  if (config.production && !process.env.SMTP_HOST)
    fail(503, "Pengiriman email belum diaktifkan. Hubungi admin.");
  const order = {
    id:
      (simulated ? "SIM-" : "EV-") +
      Date.now().toString(36).toUpperCase() +
      "-" +
      crypto.randomBytes(3).toString("hex").toUpperCase(),
    ...body,
    items,
    total: items.reduce((n, p) => n + p.price, 0),
    status: simulated ? "simulated" : "pending",
    paymentMode: config.paymentMode,
    accessToken: token(),
    createdAt: new Date().toISOString(),
    emailStatus: simulated ? "not_sent" : "pending",
  };
  await put("orders", order);
  if (simulated) {
    return res
      .status(201)
      .json({
        id: order.id,
        accessToken: order.accessToken,
        paymentMode: "simulation",
        redirectUrl: `/pesanan-selesai.html?id=${encodeURIComponent(order.id)}&token=${encodeURIComponent(order.accessToken)}`,
      });
  }
  try {
    const payment = await createPayment(order);
    order.paymentUrl = payment.redirect_url;
    await put("orders", order);
    res.status(201).json({
      id: order.id,
      accessToken: order.accessToken,
      paymentUrl: order.paymentUrl,
    });
  } catch (e) {
    order.status = "payment_error";
    await put("orders", order);
    throw e;
  }
});
app.get("/api/orders/:id", async (req, res) => {
  const o = await get("orders", req.params.id);
  if (!o || !req.query.token || o.accessToken !== req.query.token)
    fail(404, "Pesanan tidak ditemukan.");
  res.json({
    id: o.id,
    status: o.status,
    total: o.total,
    email: o.email,
    name: o.name,
    items: o.items,
    paymentMode: o.paymentMode || "midtrans",
    emailStatus: o.emailStatus,
    paymentUrl: o.paymentUrl,
  });
});
app.post("/api/payments/notification", async (req, res) => {
  if (!config.midtransKey) fail(503, "Pembayaran belum aktif.");
  const b = parse(
    z.object({
      order_id: str,
      status_code: str,
      gross_amount: str,
      signature_key: str,
      transaction_status: str,
      fraud_status: z.string().optional(),
    }),
    req.body,
  );
  const expected = crypto
    .createHash("sha512")
    .update(b.order_id + b.status_code + b.gross_amount + config.midtransKey)
    .digest("hex");
  if (
    !/^[a-f0-9]{128}$/i.test(b.signature_key) ||
    !crypto.timingSafeEqual(
      Buffer.from(expected, "hex"),
      Buffer.from(b.signature_key, "hex"),
    )
  )
    fail(403, "Signature tidak valid.");
  await locked(b.order_id, async () => {
    const o = await get("orders", b.order_id);
    if (!o) fail(404, "Pesanan tidak ditemukan.");
    if (o.status === "simulated")
      fail(
        409,
        "Pesanan simulasi tidak dapat diproses sebagai pembayaran nyata.",
      );
    if (Number(b.gross_amount) !== o.total) fail(400, "Nominal tidak cocok.");
    if (
      b.transaction_status === "settlement" ||
      (b.transaction_status === "capture" && b.fraud_status === "accept")
    ) {
      if (o.status !== "paid") {
        o.status = "paid";
        o.paidAt = new Date().toISOString();
        await put("orders", o);
      }
      if (!["sent", "preview"].includes(o.emailStatus)) await deliverOrder(o);
    } else if (
      o.status !== "paid" &&
      ["deny", "cancel", "expire"].includes(b.transaction_status)
    ) {
      o.status = b.transaction_status;
      await put("orders", o);
    }
  });
  res.json({ ok: true });
});
app.post("/api/downloads/resend", limit(5), async (req, res) => {
  const b = parse(z.object({ email, orderId: str.max(128) }), req.body);
  await locked(b.orderId, async () => {
    const o = await get("orders", b.orderId);
    if (o && o.email === b.email && o.status === "paid") await deliverOrder(o);
  });
  res.json({
    message:
      "Jika email dan nomor pesanan cocok dengan pesanan lunas, tautan baru dikirim ke email tersebut.",
  });
});
app.get("/api/downloads/:token", limit(30), async (req, res) => {
  await locked(hash(req.params.token), async () => {
    const t = await get("download_tokens", hash(req.params.token));
    if (!t || t.expires < Date.now() || t.uses >= t.maxUses)
      fail(410, "Tautan sudah kedaluwarsa. Silakan minta kirim ulang.");
    const p = await get("products", t.productId);
    const o = await get("orders", t.orderId);
    if (o?.status !== "paid" || !p?.filePath)
      fail(404, "File belum tersedia. Hubungi admin.");
    const file = path.join(config.storage, "products", p.filePath);
    await fs.access(file);
    t.uses++;
    await put("download_tokens", t);
    res.download(file, path.basename(p.filePath));
  });
});
app.post("/api/service-requests", submitLimit, async (req, res) => {
  const b = parse(
    z.object({
      ...customer,
      serviceId: str.max(128),
      notes: str.max(2000),
      address: z.string().max(1500).optional().default(""),
    }),
    req.body,
  );
  const service = await get("services", b.serviceId);
  if (!service) fail(404, "Layanan tidak ditemukan.");
  const r = {
    id: "LYN-" + crypto.randomBytes(5).toString("hex").toUpperCase(),
    ...b,
    serviceName: service.name,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  await put("service_requests", r);
  try {
    r.adminNotificationStatus = await notifyAdmin("service_requests", r);
  } catch {
    r.adminNotificationStatus = "failed";
  }
  await put("service_requests", r);
  res.status(201).json({ id: r.id });
});
async function requireAdmin(req, res, next) {
  const a = req.session.adminId && (await get("admins", req.session.adminId));
  if (
    !a ||
    !a.active ||
    Date.now() - req.session.signedInAt > 8 * 3600e3 ||
    (a.passwordChangedAt || 0) > req.session.signedInAt
  ) {
    if (req.session.adminId) req.session.destroy(() => {});
    return res.status(401).json({ error: "Silakan masuk sebagai admin." });
  }
  req.admin = a;
  next();
}
app.get("/api/admin/session", requireAdmin, (req, res) =>
  res.json({
    admin: {
      id: req.admin.id,
      email: req.admin.email,
      name: req.admin.name,
      role: req.admin.role,
    },
  }),
);
app.post("/api/admin/login", loginLimit, async (req, res) => {
  const b = parse(
      z.object({ email, password: z.string().min(1).max(256) }),
      req.body,
    ),
    a = (await all("admins")).find((a) => a.email === b.email);
  // Same generic response for an unknown, disabled, locked, or incorrect account.
  if (
    !a ||
    !a.active ||
    a.lockUntil > Date.now() ||
    !(await bcrypt.compare(b.password, a.passwordHash))
  ) {
    if (a) {
      a.failedAttempts = (a.failedAttempts || 0) + 1;
      if (a.failedAttempts >= 5) a.lockUntil = Date.now() + 15 * 60e3;
      await put("admins", a);
    }
    await audit("login_failed", a?.id || "unknown");
    fail(
      401,
      "Email atau kata sandi tidak sesuai, atau akun sementara terkunci.",
    );
  }
  a.failedAttempts = 0;
  a.lockUntil = 0;
  await put("admins", a);
  await new Promise((resolve, reject) =>
    req.session.regenerate((e) => (e ? reject(e) : resolve())),
  );
  req.session.adminId = a.id;
  req.session.signedInAt = Date.now();
  await audit("login", a.id);
  res.json({ ok: true });
});
app.post("/api/admin/logout", requireAdmin, async (req, res) => {
  await audit("logout", req.admin.id);
  req.session.destroy(() => {
    res.clearCookie("evarti.sid");
    res.json({ ok: true });
  });
});
app.post("/api/admin/password", requireAdmin, async (req, res) => {
  const b = parse(
    z.object({
      currentPassword: str,
      newPassword: z.string().min(12).max(256),
    }),
    req.body,
  );
  if (!(await bcrypt.compare(b.currentPassword, req.admin.passwordHash)))
    fail(400, "Kata sandi saat ini tidak sesuai.");
  req.admin.passwordHash = await bcrypt.hash(b.newPassword, 12);
  req.admin.passwordChangedAt = Date.now();
  await put("admins", req.admin);
  await audit("password_changed", req.admin.id);
  req.session.destroy(() => res.json({ ok: true }));
});
const adminTables = [
  ...contentTables,
  "orders",
  "service_requests",
  "admin_audit_logs",
  "settings",
  "admins",
];
app.get("/api/admin/data/:table", requireAdmin, async (req, res) => {
  const t = req.params.table;
  if (!adminTables.includes(t)) fail(404, "Modul tidak ditemukan.");
  if (t === "admins" && req.admin.role !== "owner")
    fail(403, "Khusus admin utama.");
  res.json(
    (await all(t)).filter((row) => currentContent(t, row)).map((row) => {
      const { passwordHash, trackToken, accessToken, ...safe } = row;
      return t === "booth_events" ? publicContent(t, safe) : safe;
    }),
  );
});
const price = z.coerce.number().int().min(0).max(100000000),
  image = z
    .string()
    .max(300)
    .regex(/^\/assets\/[a-zA-Z0-9_./-]+$/)
    .optional();
const schemas = {
  products: z.object({
    name: str.max(200),
    category: z.enum([
      "Preset Lightroom",
      "iPhone Preset PDF",
      "iPhone Setting PDF",
      "Digicam Setting",
    ]),
    presetType: z.enum(presetTypes).nullable().optional(),
    price,
    compareAtPrice: price.nullable().optional(),
    image,
    gallery: z.array(image.unwrap()).max(12).optional(),
    description: str,
    format: str,
    compatibility: str,
    contents: z.array(str.max(150)).max(50).optional(),
    featured: z.boolean().default(false),
    active: z.boolean().default(true),
  }).refine(
    (p) => !p.compareAtPrice || p.compareAtPrice > p.price,
    { path: ["compareAtPrice"], message: "Harga normal harus lebih tinggi dari harga jual." },
  ),
  booth_events: z
    .object({
      name: str,
      start: z.iso.date(),
      end: z.iso.date(),
      time: str,
      location: str,
      address: str,
      city: str
        .refine((value) => value.toLowerCase() === "yogyakarta", "Evarti Goes To hanya melayani area Yogyakarta.")
        .transform(() => "Yogyakarta"),
      description: str,
      image,
    })
    .refine(
      (v) => v.end >= v.start,
      "Tanggal selesai harus setelah tanggal mulai",
    ),
  services: z.object({
    name: str,
    price,
    unit: str,
    description: str,
    icon: z
      .enum(["camera", "print", "aperture", "folder", "shield"])
      .default("camera"),
    image,
  }),
  faqs: z.object({ category: z.enum(["Produk Digital", "Layanan"]), question: str, answer: str }),
  settings: z.object({
    name: str,
    tagline: str,
    whatsapp: z.string().regex(/^\d{8,16}$|^$/),
    email: z.union([z.email(), z.literal("")]),
    instagram: z.union([
      z.url().refine((v) => new URL(v).protocol === "https:"),
      z.literal(""),
    ]),
  }),
};
app.put("/api/admin/data/:table/:id", requireAdmin, async (req, res) => {
  const t = req.params.table,
    id = parse(z.string().regex(/^[\w-]{1,128}$/), req.params.id);
  if (!schemas[t]) fail(404, "Modul tidak ditemukan.");
  if (t === "settings" && id !== "site") fail(400, "Pengaturan tidak valid.");
  const b = parse(schemas[t], req.body),
    old = await get(t, id);
  const fallbackImages = {
    products: "/assets/img/product-0.webp",
    booth_events: "/assets/img/event-0.webp",
  };
  if (fallbackImages[t] && !b.image && !old?.image) b.image = fallbackImages[t];
  await put(t, {
    ...old,
    ...b,
    id,
    createdAt: old?.createdAt || new Date().toISOString(),
  });
  await audit("save_" + t, req.admin.id, id);
  res.json({ ok: true });
});
app.delete("/api/admin/data/:table/:id", requireAdmin, async (req, res) => {
  const t = req.params.table;
  if (!contentTables.includes(t)) fail(403, "Data ini tidak dapat dihapus.");
  const old = await get(t, req.params.id);
  if (!old) fail(404, "Data tidak ditemukan.");
  if (t === "products") {
    old.active = false;
    await put(t, old);
  } else await remove(t, req.params.id);
  await audit("delete_" + t, req.admin.id, req.params.id);
  res.json({ ok: true });
});
app.post(
  "/api/admin/images",
  requireAdmin,
  upload.single("image"),
  async (req, res) => {
    const f = req.file;
    const type = f && imageType(f.buffer);
    const webp =
      f &&
      f.buffer.subarray(0, 4).toString() === "RIFF" &&
      f.buffer.subarray(8, 12).toString() === "WEBP";
    if (!type && !webp)
      fail(400, "Gunakan gambar JPG, PNG atau WebP (maksimal 5 MB).");
    const name =
      uid() + (webp ? ".webp" : type === "image/png" ? ".png" : ".jpg");
    const dir = path.join(config.storage, "public-images");
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, name), f.buffer, { mode: 0o600 });
    await audit("upload_image", req.admin.id, name);
    res.status(201).json({ path: "/assets/uploads/" + name });
  },
);
app.get("/assets/uploads/:file", async (req, res) => {
  if (!/^[a-f0-9-]{36}\.(png|jpg|webp)$/.test(req.params.file))
    fail(404, "Gambar tidak ditemukan.");
  res.sendFile(path.join(config.storage, "public-images", req.params.file));
});
app.post(
  "/api/admin/products/:id/file",
  requireAdmin,
  multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 25 * 1024 * 1024, files: 1 },
  }).single("file"),
  async (req, res) => {
    const p = await get("products", req.params.id);
    if (!p) fail(404, "Produk tidak ditemukan.");
    const f = req.file,
      ext = f && path.extname(f.originalname).toLowerCase();
    if (!f || ![".pdf", ".zip", ".dng", ".xmp"].includes(ext))
      fail(400, "Gunakan file PDF, ZIP, DNG atau XMP (maksimal 25 MB).");
    if (ext === ".pdf" && !f.buffer.subarray(0, 5).equals(Buffer.from("%PDF-")))
      fail(400, "File PDF tidak valid.");
    await fs.mkdir(path.join(config.storage, "products"), {
      recursive: true,
      mode: 0o700,
    });
    const filename = uid() + ext;
    await fs.writeFile(
      path.join(config.storage, "products", filename),
      f.buffer,
      { mode: 0o600 },
    );
    p.filePath = filename;
    await put("products", p);
    await audit("upload_product", req.admin.id, p.id);
    res.json({ ok: true });
  },
);
app.patch("/api/admin/requests/:table/:id", requireAdmin, async (req, res) => {
  const t = req.params.table;
  if (t !== "service_requests")
    fail(404, "Modul tidak ditemukan.");
  const b = parse(
    z.object({
      status: z.enum([
        "pending",
        "approved",
        "active",
        "completed",
        "rejected",
        "cancelled",
      ]),
      total: price.optional(),
      shipping: price.optional(),
      adminNotes: z.string().max(2000).optional(),
      paymentInstructions: z.string().max(2000).optional(),
    }),
    req.body,
  );
  await locked("service-request:" + req.params.id, async () => {
    const r = await get(t, req.params.id);
    if (!r) fail(404, "Pengajuan tidak ditemukan.");
    if (
      ["completed", "rejected", "cancelled"].includes(r.status) &&
      b.status !== r.status
    )
      fail(409, "Pengajuan yang sudah ditutup tidak dapat dibuka kembali.");
    Object.assign(r, b);
    if (
      ["completed", "rejected", "cancelled"].includes(b.status) &&
      !r.closedAt
    )
      r.closedAt = new Date().toISOString();
    await put(t, r);
    await audit("status_" + t, req.admin.id, `${r.id}: ${b.status}`);
    try {
      r.emailStatus = await sendMail(
        r.email,
        `Pembaruan ${r.id} · Evarti Store`,
        `Halo ${r.name},\nStatus: ${r.status}\nTotal: Rp${r.total ?? "menunggu konfirmasi"}\nOngkir: Rp${r.shipping || 0}\n${r.adminNotes || ""}\n${r.paymentInstructions || ""}`,
      );
    } catch {
      r.emailStatus = "failed";
    }
    await put(t, r);
  });
  res.json({ ok: true });
});
app.post("/api/admin/admins", requireAdmin, async (req, res) => {
  if (req.admin.role !== "owner") fail(403, "Khusus admin utama.");
  const b = parse(
    z.object({
      email,
      name: str.max(100),
      password: z.string().min(12).max(256),
      role: z.enum(["owner", "admin"]),
    }),
    req.body,
  );
  if ((await all("admins")).some((a) => a.email === b.email))
    fail(409, "Email sudah terdaftar.");
  const { password, ...safe } = b;
  await put("admins", {
    id: uid(),
    ...safe,
    active: true,
    passwordHash: await bcrypt.hash(password, 12),
  });
  await audit("create_admin", req.admin.id, b.email);
  res.status(201).json({ ok: true });
});
app.post("/api/admin/orders/:id/resend", requireAdmin, async (req, res) => {
  await locked(req.params.id, async () => {
    const o = await get("orders", req.params.id);
    if (o?.status !== "paid") fail(400, "Pesanan belum lunas.");
    await deliverOrder(o);
    await audit("resend_order", req.admin.id, o.id);
  });
  res.json({ ok: true });
});
// Admin HTML is protected on the server; API authorization remains independent.
async function adminPage(req, res) {
  const a = req.session.adminId && (await get("admins", req.session.adminId));
  if (
    !a?.active ||
    Date.now() - req.session.signedInAt > 8 * 3600e3 ||
    (a.passwordChangedAt || 0) > req.session.signedInAt
  )
    return res.redirect("/admin/login");
  res
    .set("Cache-Control", "no-store")
    .sendFile(path.join(ROOT, "frontend/admin.html"));
}
app.get(["/admin", "/admin.html", "/admin/index.html"], adminPage);
app.get("/admin/login", (_q, r) =>
  r.sendFile(path.join(ROOT, "frontend/admin-login.html")),
);
app.get(["/evarti-goes-to", "/evarti-goes-to.html"], (_q, r) => {
  r.set("Cache-Control", "no-store");
  if (!config.evartiGoesToEnabled) return r.redirect(302, "/");
  return r.sendFile(path.join(ROOT, "frontend/evarti-goes-to.html"));
});
// Return product-specific metadata in the initial HTML for search and sharing.
app.get("/detail-produk.html", async (req, res) => {
  const p =
    typeof req.query.slug === "string" &&
    (await get("products", req.query.slug));
  if (!p || p.active === false)
    return res.status(404).sendFile(path.join(ROOT, "frontend/404.html"));
  let html = await fs.readFile(
    path.join(ROOT, "frontend/detail-produk.html"),
    "utf8",
  );
  const productImage = new URL(p.image || "/assets/img/product-0.webp", config.url).href;
  html = html
    .replace(
      /<title>[\s\S]*?<\/title>/,
      () => "<title>" + escape(p.name) + " · Evarti Store</title>",
    )
    .replace(
      /(name="description"\s+content=")[^"]*"/,
      (_match, prefix) => prefix + escape(p.description) + '"',
    )
    .replace(
      /(property="og:title"\s+content=")[^"]*"/,
      (_match, prefix) => prefix + escape(p.name) + ' · Evarti Store"',
    )
    .replace(
      /(property="og:description"\s+content=")[^"]*"/,
      (_match, prefix) => prefix + escape(p.description) + '"',
    )
    .replace(
      /(property="og:image"\s+content=")[^"]*"/,
      (_match, prefix) => prefix + escape(productImage) + '"',
    );
  const checkoutUrl = externalCheckoutUrl(p);
  const structured = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    image: productImage,
    sku: p.id,
    brand: { "@type": "Brand", name: "Evarti" },
    offers: {
      "@type": "Offer",
      url: checkoutUrl || config.url + "/detail-produk.html?slug=" + encodeURIComponent(p.id),
      priceCurrency: "IDR",
      price: p.price,
      availability:
        checkoutUrl ? undefined : p.filePath && config.midtransKey
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  }).replaceAll("<", "\\u003c");
  html = html.replace(
    "</head>",
    '<script type="application/ld+json">' + structured + "</script></head>",
  );
  const scriptHash = crypto
    .createHash("sha256")
    .update(structured)
    .digest("base64");
  res.set(
    "Content-Security-Policy",
    String(res.get("Content-Security-Policy")).replace(
      "script-src 'self'",
      "script-src 'self' 'sha256-" + scriptHash + "'",
    ),
  );
  res.type("html").send(html);
});

// Serve only the public frontend. Private storage is never a static directory.
app.use(
  express.static(path.join(ROOT, "frontend"), {
    extensions: ["html"],
    index: "index.html",
  }),
);

app.use("/api", (_q, r) =>
  r.status(404).json({ error: "Endpoint tidak ditemukan." }),
);
app.use((_q, r) =>
  r.status(404).sendFile(path.join(ROOT, "frontend/404.html")),
);
app.use((err, req, res, _next) => {
  if (res.headersSent) return;
  const status = err.code === "LIMIT_FILE_SIZE" ? 400 : err.status || 500;
  if (status >= 500) console.error("[server]", err.message);
  res.status(status).json({
    error:
      err.code === "LIMIT_FILE_SIZE"
        ? "Ukuran file terlalu besar."
        : status < 500 || err.status
          ? err.message
          : "Layanan belum tersedia. Coba lagi atau hubungi admin.",
  });
});
