import { chromium } from "@playwright/test";
import fs from "node:fs/promises";
await fs.mkdir("tests/screenshots", { recursive: true });
const browser = await chromium.launch({ headless: true });
for (const [name, width, height] of [
  ["desktop", 1440, 1000],
  ["mobile", 390, 844],
]) {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 1,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  for (const path of [
    "index",
    "preset-lightroom",
    "produk-digital",
    "evarti-goes-to",
    "layanan-tambahan",
    "admin-login",
  ]) {
    const response = await page.goto("http://localhost:3000/" + path + ".html");
    if (path === "evarti-goes-to" && response.request().redirectedFrom()) continue;
    await page.locator(".loading").waitFor({ state: "detached" });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: `tests/screenshots/${path}-${name}.png`,
      fullPage: true,
    });
    console.log(
      name,
      path,
      await page.evaluate(() => ({
        width: innerWidth,
        scroll: document.documentElement.scrollWidth,
        images: [...document.images]
          .filter((i) => !i.complete || i.naturalWidth === 0)
          .map((i) => i.src),
      })),
    );
  }
  console.log("Errors", name, errors);
  await page.close();
}
await browser.close();
