import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
const dir = await fs.mkdtemp(path.join(os.tmpdir(), "evarti-api-"));
process.env.STORAGE_PATH = dir;
process.env.DATA_DRIVER = "demo";
process.env.APP_URL = "http://localhost:3099";
process.env.ALLOWED_ORIGINS = "http://192.168.9.10:3099";
process.env.MIDTRANS_SERVER_KEY = "test-server-key";
process.env.PAYMENT_MODE = "midtrans";
process.env.EVARTI_GOES_TO_ENABLED = "true";
const { app } = await import("../backend/src/app.js");
const { initStore, put, get, all, closeStore } =
  await import("../backend/src/store.js");
const { cleanup, hash } =
  await import("../backend/src/services.js");
let server, base, cookie;
const request = async (url, options = {}) => {
  const res = await fetch(base + url, {
    ...options,
    headers: {
      origin: "http://localhost:3099",
      ...(options.body && !(options.body instanceof FormData)
        ? { "Content-Type": "application/json" }
        : {}),
      ...(cookie ? { cookie } : {}),
      ...options.headers,
    },
  });
  return res;
};
before(async () => {
  await initStore();
  const bcrypt = (await import("bcrypt")).default;
  await put("admins", {
    id: "test-admin",
    email: "curator@example.com",
    name: "Kurator",
    active: true,
    role: "owner",
    passwordHash: await bcrypt.hash("LongPasswordForTests!", 4),
  });
  server = app.listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  base = "http://127.0.0.1:" + server.address().port;
});
after(async () => {
  await new Promise((r) => server.close(r));
  await closeStore();
  await fs.rm(dir, { recursive: true, force: true });
});
test("catalog never exposes private digital file paths", async () => {
  const p = await get("products", "olive-preset");
  p.filePath = "secret.pdf";
  await put("products", p);
  const res = await request("/api/catalog");
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.products.length, 42);
  assert.equal(data.products.find((product) => product.id === p.id).filePath, undefined);
  assert.equal(data.products.find((product) => product.id === p.id).checkoutUrl, undefined);
  assert.equal(data.products.find((product) => product.id === "olive-base").checkoutUrl, "https://lynk.id/evartipreset/MkJ2Pvv");
});
test("a Lynk product without a local file cannot enter local checkout", async () => {
  const res = await request("/api/orders", {
    method: "POST",
    body: JSON.stringify({
      name: "Ayu",
      email: "ayu@example.com",
      confirmEmail: "ayu@example.com",
      whatsapp: "081234567890",
      items: ["olive-base"],
    }),
  });
  assert.equal(res.status, 409);
  assert.match((await res.json()).error, /Lynk\.id/);
});
test("private files and admin data reject public access", async () => {
  assert.equal((await request("/api/admin/data/orders")).status, 401);
  assert.equal((await request("/backend/storage/demo-data.json")).status, 404);
});
test("mutations reject cross-origin requests", async () => {
  const r = await request("/api/service-requests", {
    method: "POST",
    headers: { origin: "https://evil.example" },
    body: JSON.stringify({}),
  });
  assert.equal(r.status, 403);
});
test("admin login creates a session and can confirm a service request", async () => {
  const res = await request("/api/admin/login", {
    method: "POST",
    body: JSON.stringify({email: "curator@example.com", password: "LongPasswordForTests!"}),
  });
  assert.equal(res.status, 200);
  cookie = res.headers.get("set-cookie").split(";")[0];
  assert.equal((await request("/api/admin/session")).status, 200);
  const submitted = await request("/api/service-requests", {
    method: "POST",
    body: JSON.stringify({name: "Ayu", email: "ayu@example.com", whatsapp: "081234567890", serviceId: "printing", notes: "Cetak foto untuk acara keluarga."}),
  });
  assert.equal(submitted.status, 201);
  const {id} = await submitted.json();
  const route = "/api/admin/requests/service_requests/" + id;
  const confirmed = await request(route, {
    method: "PATCH",
    body: JSON.stringify({status: "approved", total: 50000, shipping: 10000, paymentInstructions: "Konfirmasi pembayaran dengan kurator."}),
  });
  assert.equal(confirmed.status, 200);
  const stored = await get("service_requests", id);
  assert.equal(stored.status, "approved");
  assert.equal(stored.total, 50000);
  assert.equal(stored.emailStatus, "preview");
  await request(route, {method: "PATCH", body: JSON.stringify({status: "completed"})});
  assert.equal((await request(route, {method: "PATCH", body: JSON.stringify({status: "approved"})})).status, 409);
});
test("removed camera rental pages and APIs are unavailable, including admin access", async () => {
  for (const route of ["/sewa-kamera.html", "/sewa-kamera", "/detail-kamera.html?id=canon-g7x", "/formulir-sewa.html", "/status-sewa.html", "/api/cameras/canon-g7x/availability?start=2027-01-01&end=2027-01-02", "/api/rentals/status/old-token", "/api/admin/data/cameras", "/api/admin/data/rental_requests", "/api/admin/rentals/missing/identity"]) {
    assert.equal((await request(route)).status, 404, route);
  }
  for (const [method, route] of [["POST", "/api/rentals"], ["PUT", "/api/admin/data/cameras/new-camera"], ["PATCH", "/api/admin/requests/rental_requests/old-request"]]) {
    assert.equal((await request(route, {method, body: JSON.stringify({})})).status, 404, route);
  }
  const catalog = await (await request("/api/catalog")).json();
  assert.equal(catalog.cameras, undefined);
});
test("legacy rental FAQ and booth fields stay out of public and admin catalogs", async () => {
  await put("faqs", {id: "legacy-rental", category: "Sewa Kamera", question: "Legacy rental question", answer: "Archived"});
  const event = (await all("booth_events"))[0];
  await put("booth_events", {...event, cameraIds: ["old-camera"], rate: 75000});
  const catalog = await (await request("/api/catalog")).json();
  assert.equal(catalog.faqs.some(f => f.id === "legacy-rental"), false);
  assert.equal(catalog.booth_events[0].cameraIds, undefined);
  assert.equal(catalog.booth_events[0].rate, undefined);
  const faqs = await (await request("/api/admin/data/faqs")).json();
  assert.equal(faqs.some(f => f.id === "legacy-rental"), false);
  assert.equal((await get("faqs", "legacy-rental")).answer, "Archived");
  const events = await (await request("/api/admin/data/booth_events")).json();
  assert.equal(events[0].cameraIds, undefined);
  const products = await (await request("/api/admin/data/products")).json();
  assert.equal(products.find((product) => product.id === "olive-preset").filePath, "secret.pdf", "admin retains digital file management");
});
test("Evarti Goes To only exposes Yogyakarta and rejects out-of-city schedules", async () => {
  const local = (await all("booth_events"))[0];
  for (const city of ["Jakarta", "Bandung"]) {
    await put("booth_events", {...local, id: "legacy-" + city.toLowerCase(), city, location: "Archived location, " + city});
  }
  const catalog = await (await request("/api/catalog")).json();
  assert.ok(catalog.booth_events.length > 0);
  assert.ok(catalog.booth_events.every(event => event.city === "Yogyakarta"));
  const events = await (await request("/api/admin/data/booth_events")).json();
  assert.ok(events.every(event => event.city === "Yogyakarta"));
  assert.equal((await get("booth_events", "legacy-jakarta")).city, "Jakarta", "old data stays stored");
  const rejected = await request("/api/admin/data/booth_events/out-of-city", {
    method: "PUT", body: JSON.stringify({...local, city: "Bandung"}),
  });
  assert.equal(rejected.status, 400);
  assert.match((await rejected.json()).error, /hanya melayani area Yogyakarta/);
  assert.equal(await get("booth_events", "out-of-city"), undefined);
  const saved = await request("/api/admin/data/booth_events/local-test", {
    method: "PUT", body: JSON.stringify({...local, city: " yogyakarta "}),
  });
  assert.equal(saved.status, 200);
  assert.equal((await get("booth_events", "local-test")).city, "Yogyakarta");
});
test("checkout always takes prices from catalog and returns a payment redirect", async () => {
  const originalFetch = globalThis.fetch;
  let snapRequest;
  globalThis.fetch = async (url, opts) => {
    if (String(url).startsWith("https://app.sandbox.midtrans.com/")) {
      snapRequest = JSON.parse(opts.body);
      return new Response(
        JSON.stringify({
          token: "snap-test",
          redirect_url: "https://app.sandbox.midtrans.com/snap/v2/test",
        }),
        { status: 201, headers: { "Content-Type": "application/json" } },
      );
    }
    return originalFetch(url, opts);
  };
  try {
    const response = await request("/api/orders", {
      method: "POST",
      body: JSON.stringify({
        name: "Ayu",
        email: "ayu@example.com",
        confirmEmail: "ayu@example.com",
        whatsapp: "081234567890",
        items: ["olive-preset"],
        total: 1,
        status: "paid",
      }),
    });
    assert.equal(response.status, 201);
    const result = await response.json();
    assert.match(result.paymentUrl, /midtrans/);
    assert.equal(snapRequest.transaction_details.gross_amount, 69000);
    assert.equal((await get("orders", result.id)).status, "pending");
    assert.equal(
      (await request("/api/orders/" + result.id + "?token=wrong")).status,
      404,
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
test("payment webhook verifies signature and amount, delivery is idempotent", async () => {
  await put("orders", {
    id: "EV-TEST",
    name: "Ayu",
    email: "ayu@example.com",
    items: [{ id: "olive-preset", name: "Olive Preset", price: 69000 }],
    total: 69000,
    status: "pending",
  });
  const body = {
    order_id: "EV-TEST",
    status_code: "200",
    gross_amount: "69000.00",
    transaction_status: "settlement",
  };
  const sign = (b) =>
    crypto
      .createHash("sha512")
      .update(b.order_id + b.status_code + b.gross_amount + "test-server-key")
      .digest("hex");
  assert.equal(
    (
      await request("/api/payments/notification", {
        method: "POST",
        body: JSON.stringify({ ...body, signature_key: "0".repeat(128) }),
      })
    ).status,
    403,
  );
  const wrong = { ...body, gross_amount: "1.00" };
  assert.equal(
    (
      await request("/api/payments/notification", {
        method: "POST",
        body: JSON.stringify({ ...wrong, signature_key: sign(wrong) }),
      })
    ).status,
    400,
  );
  const valid = { ...body, signature_key: sign(body) };
  assert.equal(
    (
      await request("/api/payments/notification", {
        method: "POST",
        body: JSON.stringify(valid),
      })
    ).status,
    200,
  );
  assert.equal(
    (
      await request("/api/payments/notification", {
        method: "POST",
        body: JSON.stringify(valid),
      })
    ).status,
    200,
  );
  assert.equal((await get("orders", "EV-TEST")).status, "paid");
  assert.equal((await all("download_tokens")).length, 1);
  const outbox = await fs.readdir(path.join(dir, "outbox"));
  assert.equal(outbox.length, 4);
});
test("download tokens require paid order and enforce limits", async () => {
  const p = await get("products", "olive-preset");
  await fs.mkdir(path.join(dir, "products"), { recursive: true });
  await fs.writeFile(path.join(dir, "products", "secret.pdf"), "%PDF-test");
  const raw = "test-download-token";
  await put("download_tokens", {
    id: hash(raw),
    orderId: "EV-TEST",
    productId: p.id,
    expires: Date.now() + 10000,
    uses: 0,
    maxUses: 1,
  });
  assert.equal((await request("/api/downloads/" + raw)).status, 200);
  assert.equal((await request("/api/downloads/" + raw)).status, 410);
});
test("cleanup removes expired sessions and download tokens", async () => {
  await put("download_tokens", {id: "expired", expires: Date.now() - 1});
  await put("admin_sessions", {id: "expired-session", expires: Date.now() - 1});
  await cleanup();
  assert.equal(await get("download_tokens", "expired"), undefined);
  assert.equal(await get("admin_sessions", "expired-session"), undefined);
});
test("initial product HTML contains specific metadata and valid structured data", async () => {
  const res = await request("/detail-produk.html?slug=olive-preset");
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(
    html,
    /<title>Olive Preset · Evarti Store<\/title>/,
  );
  assert.match(html, /name="description"\s+content="Palet hangat/);
  const structured = JSON.parse(
    html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1],
  );
  assert.equal(structured["@type"], "Product");
  assert.equal(structured.offers.price, 69000);
  assert.match(res.headers.get("content-security-policy"), /sha256-/);
});

test("CLI admin creation and password reset work while the server stays running", async () => {
  const { execFile } = await import("node:child_process");
  const { promisify } = await import("node:util");
  const run = promisify(execFile);
  const adminEmail = "external-admin@example.com";
  const create = (password) =>
    run(process.execPath, ["scripts/create-admin.js"], {
      env: {
        ...process.env,
        ADMIN_EMAIL: adminEmail,
        ADMIN_PASSWORD: password,
      },
    });
  const login = (password) =>
    request("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ email: adminEmail, password }),
    });
  await create("External-Admin-Password-1!");
  const first = await login("External-Admin-Password-1!");
  assert.equal(
    first.status,
    200,
    "server must see the account created by the CLI without restarting",
  );
  const oldCookie = first.headers.get("set-cookie").split(";")[0];
  assert.equal(
    (await request("/api/admin/session", { headers: { cookie: oldCookie } }))
      .status,
    200,
  );
  await create("External-Admin-Password-2!");
  assert.equal(
    (await request("/api/admin/session", { headers: { cookie: oldCookie } }))
      .status,
    401,
  );
  assert.equal((await login("External-Admin-Password-2!")).status, 200);
  assert.equal(
    (await all("admins")).filter((a) => a.email === adminEmail).length,
    1,
  );
});

test("concurrent CLI and server writes preserve records from both processes", async () => {
  const { execFile } = await import("node:child_process");
  const { promisify } = await import("node:util");
  const run = promisify(execFile);
  const childCode = `
    import { initStore, put, closeStore } from './backend/src/store.js';
    await initStore();
    for (let i = 0; i < 12; i++) await put('faqs', {id:'child-write-'+i, question:'Child process '+i, answer:'Retained'});
    await closeStore();
  `;
  await Promise.all([
    run(process.execPath, ["--input-type=module", "-e", childCode], {
      env: process.env,
    }),
    (async () => {
      for (let i = 0; i < 12; i++)
        await put("faqs", {
          id: "server-write-" + i,
          question: "Server process " + i,
          answer: "Retained",
        });
    })(),
  ]);
  const records = await all("faqs");
  assert.equal(
    records.filter((r) => r.id.startsWith("child-write-")).length,
    12,
  );
  assert.equal(
    records.filter((r) => r.id.startsWith("server-write-")).length,
    12,
  );
});

test("configured LAN origins pass CSRF checks while other ports stay blocked", async () => {
  const result = await request("/api/service-requests", {
    method: "POST",
    headers: { origin: "http://192.168.9.10:3099" },
    body: JSON.stringify({}),
  });
  assert.equal(
    result.status,
    400,
    "request reaches input validation for an explicitly permitted origin",
  );
  const blocked = await request("/api/service-requests", {
    method: "POST",
    headers: { origin: "http://192.168.9.10:3098" },
    body: JSON.stringify({}),
  });
  assert.equal(blocked.status, 403);
});

test("simulation checkout succeeds without Midtrans, email or download tokens", async () => {
  const { config } = await import("../backend/src/config.js");
  const previousMode = config.paymentMode,
    previousKey = config.midtransKey;
  const tokensBefore = (await all("download_tokens")).length;
  const outboxBefore = (await fs.readdir(path.join(dir, "outbox"))).length;
  config.paymentMode = "simulation";
  config.midtransKey = undefined;
  try {
    const response = await request("/api/orders", {
      method: "POST",
      body: JSON.stringify({
        name: "Demo Evarti",
        email: "demo@example.com",
        confirmEmail: "demo@example.com",
        whatsapp: "081234567890",
        items: ["iphone-setting"],
        total: 1,
      }),
    });
    assert.equal(response.status, 201);
    const result = await response.json();
    assert.match(result.id, /^SIM-/);
    assert.match(result.redirectUrl, /^\/pesanan-selesai\.html\?/);
    assert.equal(result.paymentUrl, undefined);
    const stored = await get("orders", result.id);
    assert.equal(stored.status, "simulated");
    assert.equal(stored.total, 35000);
    assert.equal(stored.emailStatus, "not_sent");
    assert.equal((await all("download_tokens")).length, tokensBefore);
    assert.equal(
      (await fs.readdir(path.join(dir, "outbox"))).length,
      outboxBefore,
    );
    const status = await (
      await request("/api/orders/" + result.id + "?token=" + result.accessToken)
    ).json();
    assert.equal(status.status, "simulated");
    assert.equal(status.paymentMode, "simulation");
    const catalog = await (await request("/api/catalog")).json();
    assert.equal(catalog.paymentMode, "simulation");
    assert.equal(catalog.paymentsEnabled, true);
    config.midtransKey = previousKey;
    const notification = {
      order_id: result.id,
      status_code: "200",
      gross_amount: "35000.00",
      transaction_status: "settlement",
    };
    notification.signature_key = crypto
      .createHash("sha512")
      .update(
        notification.order_id +
          notification.status_code +
          notification.gross_amount +
          previousKey,
      )
      .digest("hex");
    assert.equal(
      (
        await request("/api/payments/notification", {
          method: "POST",
          body: JSON.stringify(notification),
        })
      ).status,
      409,
    );
    assert.equal((await get("orders", result.id)).status, "simulated");
  } finally {
    config.paymentMode = previousMode;
    config.midtransKey = previousKey;
  }
});

test("request flags cannot activate simulation when server mode is Midtrans", async () => {
  const { config } = await import("../backend/src/config.js");
  const previousKey = config.midtransKey;
  config.midtransKey = undefined;
  try {
    const response = await request("/api/orders", {
      method: "POST",
      body: JSON.stringify({
        name: "Demo Evarti",
        email: "demo@example.com",
        confirmEmail: "demo@example.com",
        whatsapp: "081234567890",
        items: ["iphone-setting"],
        paymentMode: "simulation",
        status: "simulated",
      }),
    });
    assert.equal(response.status, 503);
  } finally {
    config.midtransKey = previousKey;
  }
});

test("production configuration refuses simulation checkout", async () => {
  const { execFile } = await import("node:child_process");
  const { promisify } = await import("node:util");
  const run = promisify(execFile);
  await assert.rejects(
    () =>
      run(
        process.execPath,
        ["--input-type=module", "-e", "import './backend/src/config.js'"],
        {
          env: {
            ...process.env,
            NODE_ENV: "production",
            DATA_DRIVER: "mysql",
            APP_URL: "https://evarti.example",
            SESSION_SECRET: "a".repeat(64),
            PAYMENT_MODE: "simulation",
          },
        },
      ),
    (error) =>
      error.code === 1 &&
      error.stderr.includes("hanya boleh digunakan untuk pengembangan lokal"),
  );
});
