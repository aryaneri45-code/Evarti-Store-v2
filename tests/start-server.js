import os from "node:os";
import path from "node:path";
import fs from "node:fs/promises";
import bcrypt from "bcrypt";
process.env.STORAGE_PATH = await fs.mkdtemp(
  path.join(os.tmpdir(), "evarti-e2e-"),
);
process.env.DATA_DRIVER = "demo";
process.env.PAYMENT_MODE = "midtrans";
process.env.EVARTI_GOES_TO_ENABLED ??= "false";
process.env.PORT = "3100";
process.env.APP_URL = "http://localhost:3100";
const { initStore, put, closeStore } = await import("../backend/src/store.js");
await initStore();
await put("admins", {
  id: "e2e-admin",
  email: "test-admin@example.com",
  name: "Kurator Test",
  role: "owner",
  active: true,
  passwordHash: await bcrypt.hash("E2E-Only-Password-2026!", 4),
});
const { app } = await import("../backend/src/app.js");
const server = app.listen(3100, "127.0.0.1", () =>
  console.log("E2E server ready"),
);
async function stop() {
  server.close(async () => {
    await closeStore();
    await fs.rm(process.env.STORAGE_PATH, { recursive: true, force: true });
    process.exit(0);
  });
}
process.on("SIGTERM", stop);
process.on("SIGINT", stop);
