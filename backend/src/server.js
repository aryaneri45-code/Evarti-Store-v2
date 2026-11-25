import { app } from "./app.js";
import { config } from "./config.js";
import { initStore, closeStore } from "./store.js";
import { cleanup } from "./services.js";
await initStore();
await cleanup();
const timer = setInterval(
  () => cleanup().catch((e) => console.error("Cleanup:", e.message)),
  3600e3,
);
timer.unref();
const server = app.listen(config.port, config.host, () => {
  console.log(`Evarti Store: ${config.url} (${config.driver})`);
  console.log(`Mendengarkan pada ${config.host}:${config.port}`);
  if (config.driver === "demo")
    console.log(
      "Mode demo lokal: data tersimpan di backend/storage. Pembayaran memerlukan Midtrans; email tanpa SMTP masuk ke outbox privat.",
    );
});
async function stop() {
  clearInterval(timer);
  server.close(async () => {
    await closeStore();
    process.exit(0);
  });
}
process.on("SIGTERM", stop);
process.on("SIGINT", stop);
