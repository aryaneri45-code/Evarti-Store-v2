import { test, expect } from "@playwright/test";
async function ready(page, path) {
  await page.goto(path);
  await expect(page.locator(".loading")).toHaveCount(0);
  await page.evaluate(() => document.fonts.ready);
}
async function login(page) {
  await ready(page, "/admin/login");
  await page.getByLabel("Email pengelola").fill("test-admin@example.com");
  await page
    .getByLabel("Kata sandi", { exact: true })
    .fill("E2E-Only-Password-2026!");
  await page.getByRole("button", { name: "Masuk ke Backoffice" }).click();
  await expect(
    page.getByRole("heading", { name: "Ruang Kurator Evarti" }),
  ).toBeVisible();
}
test("home preview, category filters, cart persistence and honest checkout", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await ready(page, "/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Abadikan Cerita",
  );
  await expect(page.locator("a[href*=\"sewa-kamera\"], a[href*=\"detail-kamera\"], a[href*=\"formulir-sewa\"]")).toHaveCount(0);
  const featured = page.getByRole("region", { name: "Preset Pilihan" });
  await expect(featured.getByRole("article")).toHaveCount(3);
  await expect(featured.getByRole("link", { name: /Olive Base Rp/ })).toHaveAttribute("href", "/detail-produk.html?slug=olive-base");
  await expect(featured.getByRole("link", { name: "Beli Olive Base di Lynk.id" })).toHaveAttribute("href", "https://lynk.id/evartipreset/MkJ2Pvv");
  const toneLab = page.getByRole("region", { name: /Sentuhan Halus Analog/ });
  await toneLab.getByRole("slider").fill("65");
  await expect(toneLab.locator(".compare")).toHaveCSS("--split", "65%");
  await expect(page.getByRole("region", { name: "Cara Membeli Preset" })).toContainText("Beli di Lynk.id");
  const menuToggle = page.getByRole("button", {name: "Buka menu", exact: true});
  if (await menuToggle.isVisible()) {
    await menuToggle.click();
    await page.locator("#mobile-dropdown").getByRole("link", {name: "Preset Lightroom", exact: true}).click();
  } else {
    await page.getByRole("navigation", {name: "Navigasi utama", exact: true}).getByRole("link", {name: "Preset Lightroom", exact: true}).click();
  }
  await expect(page).toHaveURL(/preset-lightroom\.html/);
  const range = page.getByRole("slider");
  await range.fill("70");
  await expect(page.locator(".compare")).toHaveCSS("--split", "70%");
  const cards = page.locator("#product-grid article");
  await expect(cards).toHaveCount(39);
  const presetSidebar = page.getByRole("complementary", { name: "Kategori" });
  for (const [type, count] of [["Single Preset", 22], ["Special Bundle", 3], ["Preset Pack", 14]]) {
    const filter = presetSidebar.getByRole("button", { name: type, exact: true });
    await filter.click();
    await expect(filter).toHaveAttribute("aria-pressed", "true");
    await expect(cards).toHaveCount(count);
  }
  const presetSearch = page.getByRole("searchbox", {name: "Cari preset Lightroom", exact: true});
  await presetSearch.fill("iPhone");
  await expect(page.locator("#product-grid article")).toHaveCount(0);
  await presetSearch.fill("");
  await page.locator("#sort").selectOption("low");
  await expect(page.locator("#product-grid h3").first()).toContainText("Veil Preset");
  await page.locator("#product-grid").getByRole("link", { name: "Olive Preset", exact: true }).click();
  await expect(page.locator(".breadcrumb").getByRole("link", {name: "Preset Lightroom", exact: true})).toHaveAttribute("href", "/preset-lightroom.html");
  await expect(page.locator(".preset-contents li")).toHaveCount(5);
  await expect(page.locator(".detail-price del")).toContainText("250.000");
  await page.getByRole("button", { name: "Coba slider sebelum dan sesudah" }).click();
  const comparison = page.getByRole("slider", { name: /Sebelum dan sesudah · Olive Preset/ });
  await expect(comparison).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".compare-cropped")).toHaveCSS("--split", "51%");
  await expect(page.locator(".compare-cropped .before img")).toHaveAttribute("src", "/assets/img/presets/dD7AYK5-2.webp");
  await page.getByRole("button", { name: "Lihat foto 1", exact: true }).click();
  await expect(comparison).toHaveCount(0);
  await expect(page.locator("#preset-photo")).toHaveAttribute("src", "/assets/img/presets/dD7AYK5-1.webp");
  await page.getByRole("button", { name: "Lihat foto 2", exact: true }).click();
  await expect(comparison).toHaveValue("50");
  await expect(page.getByRole("link", { name: "Lihat ulasan di Lynk.id" })).toHaveAttribute("href", "https://lynk.id/evartipreset/dD7AYK5");
  await ready(page, "/produk-digital.html");
  await expect(page.locator("#product-grid article")).toHaveCount(3);
  await expect(page.getByRole("region", { name: "Bagaimana Cara Kerjanya?" }).locator(".step .icon-tile svg")).toHaveCount(3);
  await expect(page.locator("#product-grid .product-meta").filter({hasText: "Preset Lightroom"})).toHaveCount(0);
  await expect(page.getByRole("button", {name: "Preset Lightroom", exact: true})).toHaveCount(0);
  await page.getByRole("searchbox", {name: "Cari produk digital", exact: true}).fill("Olive Preset");
  await expect(page.locator("#product-grid article")).toHaveCount(0);
  await page.getByRole("searchbox", {name: "Cari produk digital", exact: true}).fill("");
  await page.getByRole("complementary", { name: "Kategori" })
    .getByRole("button", { name: "iPhone Setting PDF", exact: true })
    .click();
  await expect(page.locator("#product-grid article")).toHaveCount(1);
  await page.getByRole("button", { name: "Tambah", exact: true }).click();
  await expect(page.locator("#toast")).toContainText("ditambahkan");
  await page.getByRole("button", { name: "iPhone Preset PDF", exact: true }).click();
  await page.getByRole("button", { name: "Tambah", exact: true }).click();
  await ready(page, "/keranjang.html");
  await expect(page.locator(".cart-item")).toHaveCount(2);
  await page.reload();
  await expect(page.locator(".cart-item")).toHaveCount(2);
  await expect(page.locator(".summary-total")).toContainText("94.000");
  await page.getByRole("link", { name: "Lanjut ke Checkout" }).click();
  await page.getByLabel("Nama lengkap").fill("Ayu Pratama");
  await page.getByLabel("Email aktif").fill("ayu@example.com");
  await page.getByLabel("Nomor WhatsApp").fill("081234567890");
  await page.getByLabel("Konfirmasi email").fill("ayu@example.com");
  await page.getByRole("checkbox").check();
  await page
    .getByRole("button", { name: "Lanjut Pembayaran Midtrans" })
    .click();
  await expect(page.locator(".form-error")).toContainText(
    "Pembayaran belum diaktifkan",
  );
  expect(errors).toEqual([]);
});
test("preset comparisons start on single examples and show included photos in bundles", async ({ page }) => {
  await ready(page, "/detail-produk.html?slug=olive-base");
  await expect(page.getByRole("slider", { name: /Olive Base/ })).toBeVisible();
  await ready(page, "/detail-produk.html?slug=paket-bundling-olive-x-aruna");
  const example = page.getByRole("button", { name: "Lihat perbandingan Aruna Preset" });
  await example.click();
  await expect(example).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("slider", { name: /Aruna Preset/ })).toBeVisible();
  await expect(page.getByText("Contoh dari Aruna Preset")).toBeVisible();
  await ready(page, "/detail-produk.html?slug=veil-preset");
  await expect(page.locator("#preset-photo")).toBeVisible();
  await expect(page.getByRole("slider")).toHaveCount(0);
});
test("each home gallery photo opens its own description", async ({ page }) => {
  await ready(page, "/");
  const hero = page.locator(".home-hero");
  const tiles = hero.getByRole("button", { name: /^Lihat foto / });
  const descriptions = new Set();
  await expect(hero).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(tiles).toHaveCount(9);
  if (await page.evaluate(() => matchMedia("(hover: hover)").matches)) {
    for (const tile of await tiles.all()) {
      await tile.hover();
      await expect(tile).toHaveCSS("--hero-split", "50%");
    }
  }
  for (const tile of await tiles.all()) {
    const title = (await tile.getAttribute("aria-label")).replace("Lihat foto ", "");
    const image = await tile.locator("img").first().getAttribute("src");
    await tile.click();
    const dialog = page.getByRole("dialog", { name: title, exact: true });
    await expect(dialog.getByRole("img", { name: title, exact: true })).toHaveAttribute("src", image);
    const caption = dialog.locator("figcaption");
    await expect(caption).toBeVisible();
    descriptions.add(await caption.textContent());
    await dialog.getByRole("button", { name: "Tutup dialog" }).click();
    await expect(dialog).toBeHidden();
    await expect(tile).toBeFocused();
  }
  expect(descriptions.size).toBe(9);
  const first = tiles.first();
  // Keyboard navigation activates the same split preview as a mouse.
  await hero.getByRole("link", { name: "Jelajahi Preset" }).focus();
  await page.keyboard.press("Shift+Tab");
  await expect(tiles.last()).toHaveCSS("--hero-split", "50%");
  await first.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Cahaya dari Jendela" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("slider").fill("70");
  await expect(dialog.locator(".compare")).toHaveCSS("--split", "70%");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(first).toBeFocused();
  await hero.getByRole("link", { name: "Jelajahi Preset" }).click();
  await expect(page).toHaveURL(/preset-lightroom\.html$/);
});
test("home carousels loop to the left and respect reduced motion", async ({ page }) => {
  await ready(page, "/");
  for (const [title, railId] of [["Preset Pilihan", "home-preset-rail"], ["Ulasan Preset", "home-review-rail"]]) {
    const section = page.getByRole("region", { name: title });
    const rail = section.locator("#" + railId);
    const scrollPosition = () => rail.evaluate((element) => element.scrollLeft);
    await expect(section.getByRole("button", { name: /Sebelumnya|Berikutnya|Jeda putaran|Putar otomatis/ })).toHaveCount(0);
    await rail.scrollIntoViewIfNeeded();
    const start = await scrollPosition();
    await expect.poll(scrollPosition).toBeGreaterThan(start + 8);
    await rail.evaluate((element) => {
      const firstCard = element.firstElementChild.getBoundingClientRect();
      const firstCopy = element.querySelector("[data-carousel-copy]").getBoundingClientRect();
      element.scrollLeft = firstCopy.left - firstCard.left - 12;
    });
    await expect.poll(scrollPosition).toBeLessThan(100);
    const wrapped = await scrollPosition();
    await expect.poll(scrollPosition).toBeGreaterThan(wrapped + 8);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  const rail = page.locator("#home-preset-rail");
  await rail.scrollIntoViewIfNeeded();
  expect(await rail.evaluate(async (element) => {
    const initial = element.scrollLeft;
    await new Promise((resolve) => setTimeout(resolve, 350));
    return element.scrollLeft - initial;
  })).toBe(0);
  await expect(rail.locator("[data-carousel-copy]").first()).toBeHidden();
  await rail.evaluate((element) => { element.scrollLeft = 100; });
  expect(await rail.evaluate((element) => element.scrollLeft)).toBe(100);
});
test("home shows Lynk review summaries and a local Instagram preview", async ({ page }) => {
  await page.route("**/api/catalog", async (route) => {
    const response = await route.fetch();
    const catalog = await response.json();
    catalog.settings.instagram = "https://www.instagram.com/evarti-example/";
    await route.fulfill({ response, json: catalog });
  });
  await ready(page, "/");
  const testimonials = page.getByRole("region", { name: "Ulasan Preset" });
  const captions = testimonials.getByRole("figure").locator("figcaption");
  await expect(captions).toHaveCount(3);
  await expect(captions.first()).toContainText("Ringkasan ulasan Lynk.id");

  const instagram = page.getByRole("region", { name: "Instagram Evarti" });
  await expect(instagram.getByText(/Contoh feed/)).toBeVisible();
  await expect(instagram.getByRole("link", { name: "Buka Instagram" })).toHaveAttribute(
    "href", "https://www.instagram.com/evarti-example/",
  );
  const photos = instagram.getByRole("button", { name: /^Lihat foto / });
  await expect(photos).toHaveCount(4);
  const tile = instagram.getByRole("button", { name: "Lihat foto Kamera di Atas Linen" });
  await tile.click();
  const dialog = page.getByRole("dialog", { name: "Kamera di Atas Linen" });
  await expect(dialog.locator("figcaption")).toContainText("Kamera analog");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(tile).toBeFocused();
});
test("service request can be reviewed and confirmed in admin", async ({page}, info) => {
  await ready(page, "/layanan-tambahan.html");
  await page.getByRole("button", {name: "Ajukan Layanan"}).nth(1).click();
  await page.getByLabel("Nama lengkap").fill("Ayu " + info.project.name);
  await page.getByLabel("Email aktif").fill("ayu@example.com");
  await page.getByLabel("Nomor WhatsApp").fill("081234567890");
  await page.getByLabel("Kebutuhan & jadwal").fill("Cetak 10 foto untuk acara keluarga minggu depan.");
  await page.getByRole("button", {name: "Kirim Pengajuan", exact: true}).click();
  await expect(page.getByRole("dialog")).toContainText("diterima");
  await page.keyboard.press("Escape");
  await login(page);
  await expect(page.locator("#admin-sidebar")).not.toContainText("Sewa Kamera");
  await page.goto("/admin#service_requests");
  await page.locator(".service-request").filter({hasText: "Ayu " + info.project.name}).click();
  await page.getByRole("combobox", {name: "Status pengajuan", exact: true}).selectOption("approved");
  await page.getByLabel("Total tagihan final").fill("50000");
  await page.getByLabel("Ongkos kirim").fill("10000");
  await page.getByLabel("Instruksi pembayaran & ketentuan").fill("Hubungi kurator untuk konfirmasi pembayaran.");
  await page.getByRole("button", {name: "Simpan & Kirim Pembaruan Email"}).click();
  await expect(page.locator("#toast")).toContainText("Pengajuan diperbarui");
  await expect(page.locator("#request-detail")).toContainText("Disetujui");
});
test("admin CRUD updates public FAQ and logout revokes access", async ({
  page,
}, info) => {
  await page.addInitScript(() => {
    Object.defineProperty(globalThis.crypto, "randomUUID", {
      value: undefined,
      configurable: true,
    });
  });
  await login(page);
  await page.goto("/admin#faqs");
  await page.getByRole("button", { name: "Tambah FAQ" }).click();
  await page
    .getByLabel("Pertanyaan", { exact: true })
    .fill("Pertanyaan audit " + info.project.name);
  await page
    .getByLabel("Jawaban", { exact: true })
    .fill("Jawaban ini dibuat untuk memverifikasi alur pengelolaan FAQ.");
  await page.getByRole("button", { name: "Simpan Perubahan" }).click();
  await expect(page.locator("#toast")).toContainText("Perubahan disimpan");
  await ready(page, "/kontak-panduan.html");
  await page
    .getByLabel("Cari pertanyaan umum")
    .fill("Pertanyaan audit " + info.project.name);
  await expect(page.locator("#faq-list details")).toHaveCount(1);
  await page.locator("#faq-list summary").click();
  await expect(page.locator("#faq-list p")).toBeVisible();
  await ready(page, "/admin");
  await page.getByRole("button", { name: "Keluar", exact: true }).click();
  await expect(page).toHaveURL(/admin\/login/);
  await page.goto("/admin");
  await expect(page).toHaveURL(/admin\/login/);
});
test("Evarti Goes To visibility follows its public availability", async ({ page }) => {
  const enabled = process.env.EVARTI_GOES_TO_ENABLED === "true";
  await ready(page, "/");
  await expect(page.locator('a[href="/evarti-goes-to.html"]')).toHaveCount(enabled ? 4 : 0);
  const catalog = await (await page.request.get("/api/catalog")).json();
  expect(catalog.evartiGoesToEnabled).toBe(enabled);

  if (!enabled) {
    expect(catalog.booth_events).toEqual([]);
    for (const path of ["/evarti-goes-to.html", "/evarti-goes-to"]) {
      const response = await page.request.get(path, { maxRedirects: 0 });
      expect(response.status()).toBe(302);
      expect(response.headers().location).toBe("/");
    }
    await login(page);
    const menu = page.getByRole("button", { name: "Buka menu admin" });
    if (await menu.isVisible()) await menu.click();
    await expect(page.getByRole("link", { name: "Agenda Evarti Goes To" })).toBeVisible();
    const response = await page.request.get("/api/admin/data/booth_events");
    expect(response.ok()).toBe(true);
    expect(await response.json()).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: "visual-week", city: "Yogyakarta" }),
    ]));
    return;
  }

  await ready(page, "/evarti-goes-to.html");
  await expect(page.getByRole("heading", {level: 1})).toContainText("Yogyakarta");
  await expect(page.locator("#events")).toContainText("Belum ada jadwal mendatang di Yogyakarta");
  await page.getByRole("button", { name: "Selesai", exact: true }).click();
  await page.locator("[data-event-detail]").first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("dialog")).toContainText("Yogyakarta");
  await expect(
    page.getByRole("link", { name: "Buka Peta", exact: true }),
  ).toHaveAttribute("href", /google.com\/maps/);
  await page.keyboard.press("Escape");
  await expect(page.locator("#events")).toContainText("Selesai");
});
test("service requests can be submitted from the public page", async ({ page }, info) => {
  await ready(page, "/layanan-tambahan.html");
  await page.getByRole("button", { name: "Ajukan Layanan" }).first().click();
  await page.getByLabel("Nama lengkap").fill("Layanan " + info.project.name);
  await page.getByLabel("Email aktif").fill("layanan@example.com");
  await page.getByLabel("Nomor WhatsApp").fill("081234567890");
  await page
    .getByLabel("Kebutuhan & jadwal")
    .fill("Properti untuk foto keluarga minggu depan.");
  await page.getByRole("button", { name: "Kirim Pengajuan" }).click();
  await expect(page.getByRole("dialog")).toContainText("diterima");
});
test("responsive pages fit 375, 768, 1024 and 1440 px without JS errors", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const width of [375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of [
      "/",
      "/preset-lightroom.html",
      "/produk-digital.html",
      "/evarti-goes-to.html",
      "/layanan-tambahan.html",
      "/kontak-panduan.html",
      "/admin/login",
    ]) {
      await ready(page, path);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        `${path} at ${width}px`,
      ).toBe(true);
    }
  }
  expect(errors).toEqual([]);
});
