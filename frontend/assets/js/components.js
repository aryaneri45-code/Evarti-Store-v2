import {
  esc,
  isLightroomPreset,
  icon,
  rupiah,
  cart,
  $,
  $$,
  field,
} from "./shared.js";

const paymentMethods = [
  ["mastercard", "Mastercard"],
  ["visa", "Visa"],
  ["ovo", "OVO"],
  ["gopay", "GoPay"],
  ["shopeepay", "ShopeePay"],
  ["qris", "QRIS"],
];

export function shell(page, data) {
  const showNavItem = ([name]) => name !== "evarti-goes-to" || data.evartiGoesToEnabled;
  const nav = [
    ["index", "Beranda"],
    ["preset-lightroom", "Preset Lightroom"],
    ["produk-digital", "Produk Digital"],
    ["evarti-goes-to", "Evarti Goes To"],
    ["layanan-tambahan", "Layanan & Bantuan"],
    ["kontak-panduan", "Kontak"],
  ].filter(showNavItem);
  const detailProduct = data.products.find(
    (product) => product.id === new URLSearchParams(location.search).get("slug"),
  );
  const collection = isLightroomPreset(detailProduct) ? "preset-lightroom" : "produk-digital";
  const active = (n) => page === n || (page === "detail-produk" && n === collection);
  const searchCollection = page === "preset-lightroom" || (page === "detail-produk" && collection === "preset-lightroom")
    ? "preset-lightroom" : "produk-digital";
  const link = ([n, label]) =>
    `<a href="/${n === "index" ? "index" : n}.html" ${active(n) ? 'aria-current="page"' : ""}>${label}</a>`;
  $("#header").innerHTML =
    `<header class="site-header">
      <div class="container header-inner">
        <a class="logo" href="/" aria-label="Evarti Store, beranda"><img src="/assets/brand/evarti-logo.png" alt="Evarti — Weaving stories into your life" width="126" height="42"></a>
        <nav class="desktop-nav" aria-label="Navigasi utama">${nav.map(link).join("")}</nav>
        <div class="header-actions">
          <a class="icon-button" href="/keranjang.html" aria-label="Keranjang belanja">${icon("bag")}<span class="cart-count" data-cart-count ${cart().length ? "" : "hidden"}>${cart().length}</span></a>
          <a class="icon-button" href="/${searchCollection}.html" aria-label="${searchCollection === "preset-lightroom" ? "Cari preset Lightroom" : "Cari produk digital"}">${icon("search")}</a>
          <button class="icon-button mobile-menu-toggle" type="button" aria-label="Buka menu" aria-expanded="false" aria-controls="mobile-dropdown">${icon("menu")}</button>
        </div>
      </div>
      <nav class="mobile-dropdown" id="mobile-dropdown" aria-label="Menu seluler" hidden>${nav.map(link).join("")}</nav>
    </header>
    <nav class="mobile-nav" aria-label="Navigasi bawah">${[
      ["index", "Beranda", "home"],
      ["preset-lightroom", "Preset", "palette"],
      ["produk-digital", "Produk", "folder"],
      ["evarti-goes-to", "Booth", "calendar"],
      ["kontak-panduan", "Bantuan", "chat"],
    ].filter(showNavItem).map(([n, t, i]) => `<a href="/${n}.html" ${active(n) ? 'aria-current="page"' : ""}>${icon(i)}<span>${t}</span></a>`).join("")}</nav>`;
  const settings = data.settings;
  const copyright = `© ${new Date().getFullYear()} Evarti Store. Hak cipta dilindungi.`;
  const helpLinks = [
    ["/syarat-ketentuan.html", "Syarat & Ketentuan"],
    ["/kontak-panduan.html", "FAQ & Panduan"],
    ["/kirim-ulang-tautan.html", "Kirim Ulang Tautan"],
    ["/kebijakan-privasi.html", "Kebijakan Privasi"],
  ].map(([href, label]) => `<a href="${href}">${label}</a>`).join("");
  const contacts = [
    [settings.instagram, "instagram", "Instagram Evarti"],
    [settings.whatsapp && `https://wa.me/${settings.whatsapp}`, "whatsapp", "WhatsApp Evarti"],
  ].filter(([href]) => href).map(([href, glyph, label]) =>
    `<a href="${esc(href)}" aria-label="${label}" target="_blank" rel="noopener noreferrer">${icon(glyph)}</a>`,
  ).join("");
  $("#footer").innerHTML =
    `<footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <nav aria-labelledby="footer-help-title">
            <h2 id="footer-help-title">Bantuan & Dukungan</h2>
            <div class="footer-help-links">${helpLinks}</div>
          </nav>
          <div>
            <h2 id="footer-payment-title">Metode Pembayaran</h2>
            <ul class="footer-payments" role="list" aria-labelledby="footer-payment-title">
              ${paymentMethods.map(([file, label]) =>
                `<li><img src="/assets/brand/payments/${file}.webp" alt="${label}" width="40" height="20" loading="lazy" decoding="async"></li>`,
              ).join("")}
            </ul>
            <p class="footer-payment-note">Lihat metode yang tersedia saat checkout.</p>
          </div>
        </div>
        <div class="footer-bottom">
          ${contacts ? `<nav class="footer-contacts" aria-label="Kontak resmi Evarti">${contacts}</nav>` : ""}
          <p>${copyright}</p>
        </div>
      </div>
    </footer>`;
  const toggle = $(".mobile-menu-toggle");
  const mobileMenu = $("#mobile-dropdown");
  const setMenuOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    mobileMenu.hidden = !open;
  };
  toggle.onclick = () => setMenuOpen(mobileMenu.hidden);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !mobileMenu.hidden) {
      setMenuOpen(false);
      toggle.focus({ preventScroll: true });
    }
  });
}
export function productPrice(p) {
  return `<span class="price-pair"><strong>${rupiah(p.price)}</strong>${p.compareAtPrice > p.price
    ? `<del class="price-before"><span class="sr-only">Harga normal </span>${rupiah(p.compareAtPrice)}</del>`
    : ""}</span>`;
}
export function lynkPurchaseLink(product, className, iconOnly = false) {
  return `<a class="${className}" href="${esc(product.checkoutUrl)}" target="_blank" rel="noopener noreferrer"
    aria-label="Beli ${esc(product.name)} di Lynk.id">${icon("bag")}${iconOnly ? "" : " Beli di Lynk.id"}</a>`;
}
function presetCard(p) {
  const detail = `/detail-produk.html?slug=${encodeURIComponent(p.id)}`;
  return `<article class="card product-card catalog-preset">
    <a class="product-image" href="${detail}" tabindex="-1" aria-hidden="true">
      <img src="${esc(p.image)}" alt="" width="480" height="480" loading="lazy" decoding="async">
    </a>
    <div class="product-body">
      <div class="product-meta">${esc(p.presetType || p.category)}</div>
      <h3><a href="${detail}">${esc(p.name)}</a></h3>
      <div class="product-bottom">${productPrice(p)}</div>
      <div class="product-buttons">
        <a class="button secondary small" href="${detail}">Detail</a>
        ${p.checkoutUrl
          ? lynkPurchaseLink(p, "button small")
          : `<button class="button small" data-add="${esc(p.id)}">${icon("bag")} <span>Tambah</span></button>`}
      </div>
    </div>
  </article>`;
}
export function productCard(p) {
  if (isLightroomPreset(p)) return presetCard(p);
  return `<article class="card product-card"><a class="product-image" href="/detail-produk.html?slug=${encodeURIComponent(p.id)}" tabindex="-1" aria-hidden="true"><img src="${esc(p.image)}" alt="" width="600" height="400" loading="lazy"><span class="image-badge">${esc(p.category === "Preset Lightroom" ? "DNG + XMP · Mobile & Desktop" : "PDF GUIDE · Digital Edition")}</span><div class="palette"><span>PALETTE DNA</span><div class="swatches"><span></span><span></span><span></span><span></span></div></div></a><div class="product-body"><div class="product-meta">${esc(p.category)} · Digital Collection</div><h3><a href="/detail-produk.html?slug=${encodeURIComponent(p.id)}">${esc(p.name)}</a></h3><p>${esc(p.description)}</p><div class="product-features"><div>${icon("check")} ${esc(p.format)}</div><div>${icon("check")} Panduan penggunaan disertakan</div></div><div class="product-bottom"><strong>${rupiah(p.price)}</strong><small class="muted">Sekali beli</small></div><div class="product-buttons"><a class="button secondary small" href="/detail-produk.html?slug=${encodeURIComponent(p.id)}">${icon("eye")} Detail</a><button class="button small" data-add="${esc(p.id)}">${icon("bag")} <span>Tambah</span></button></div></div></article>`;
}
export function featuredPresetCard(preset) {
  const title = esc(preset.name);
  return `<article class="card home-preset">
    <a class="home-preset-link" href="/detail-produk.html?slug=${encodeURIComponent(preset.id)}">
      <img src="${esc(preset.image)}" alt="" loading="lazy" decoding="async">
      <div class="home-preset-info">
        <h3>${title}</h3>
        <p>${productPrice(preset)}</p>
      </div>
    </a>
    ${preset.checkoutUrl
      ? lynkPurchaseLink(preset, "icon-button home-preset-add", true)
      : `<button class="icon-button home-preset-add" type="button" aria-label="Tambah ${title} ke keranjang" data-add="${esc(preset.id)}">${icon("bag")}</button>`}
  </article>`;
}
export function wireCarousel(rail, pixelsPerSecond) {
  const cards = [...rail.children];
  if (cards.length < 2) return;
  rail.classList.toggle("home-carousel-pair", cards.length === 2);
  const copies = cards.map((card) => {
    const copy = card.cloneNode(true);
    copy.dataset.carouselCopy = "";
    copy.setAttribute("aria-hidden", "true");
    $$("a, button", copy).forEach((control) => { control.tabIndex = -1; });
    // Mouse clicks still open the copied link without focusing the duplicate.
    copy.addEventListener("mousedown", (event) => event.preventDefault());
    return copy;
  });
  rail.append(...copies);

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const mouseHover = matchMedia("(hover: hover)");
  let visible = false;
  let frame = 0;
  let previousTime = 0;
  let loopWidth = 0;
  let position = 0;
  let lastOffset = 0;

  const advance = (time) => {
    frame = requestAnimationFrame(advance);
    const elapsed = previousTime ? Math.min(time - previousTime, 50) : 0;
    previousTime = time;
    const offset = rail.scrollLeft;
    if (offset !== lastOffset) {
      position = Math.max(0, offset);
      lastOffset = offset;
      return;
    }
    if (loopWidth <= 0 || rail.matches(":focus-within, :active") ||
        (mouseHover.matches && rail.matches(":hover")) || $("dialog[open]")) return;

    // Reset at the identical set of cards so the strip keeps moving left.
    position = (position + elapsed * pixelsPerSecond / 1000) % loopWidth;
    rail.scrollLeft = position;
    lastOffset = rail.scrollLeft;
  };
  const updateAnimation = () => {
    if (visible && !motion.matches && !document.hidden) {
      if (!frame) frame = requestAnimationFrame(advance);
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
      previousTime = 0;
    }
  };
  const resize = new ResizeObserver(() => {
    loopWidth = copies[0].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
  });
  resize.observe(rail);
  resize.observe(copies[0]);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateAnimation();
  }).observe(rail);
  motion.addEventListener("change", updateAnimation);
  document.addEventListener("visibilitychange", updateAnimation);
}

export function compare(image = "/assets/img/mobile-1.webp", { crop, label } = {}) {
  const src = esc(image);
  const layer = (side, x) => `<div class="compare-panel ${side}" aria-hidden="true">
    <img src="${src}" alt="" style="--source-offset: ${-100 * x / crop.width}%">
  </div>`;
  const cropStyle = crop ? `style="--crop-ratio: ${crop.width} / ${crop.height};
    --source-width: ${96000 / crop.width}%; --source-height: ${96000 / crop.height}%;
    --source-top: ${-100 * crop.top / crop.height}%"` : "";
  return `<div class="compare-preview">
    <div class="compare${crop ? " compare-cropped" : ""}" ${cropStyle}>
      ${crop ? layer("after", crop.afterX) + layer("before", crop.beforeX) : `
        <img class="after" src="${src}" alt="${esc(label || "Pratinjau nuansa hangat setelah preset")}" width="800" height="600">
        <img class="before" src="${src}" alt="" aria-hidden="true" width="800" height="600">`}
      <span class="compare-label left" aria-hidden="true">Before</span>
      <span class="compare-label right" aria-hidden="true">After</span>
      <span class="line" aria-hidden="true"></span>
      <input type="range" min="0" max="100" value="50" aria-label="${esc(label ? "Sebelum dan sesudah · " + label : "Perbandingan foto sebelum dan sesudah preset")}" data-compare>
    </div>
    <p class="compare-hint">${crop ? "Geser untuk membandingkan sebelum dan sesudah." : "Geser untuk menjelajahi nuansa warna. Simulasi visual tone."}</p>
  </div>`;
}
export function wireCompare(root = document) {
  $$("[data-compare]", root).forEach(
    (input) =>
      (input.oninput = () =>
        input
          .closest(".compare")
          .style.setProperty("--split", input.value + "%")),
  );
}
export const faqItem = (f) =>
  `<details class="faq-item"><summary>${esc(f.question)}</summary><p>${esc(f.answer)}</p></details>`;
export const heading = (
  title,
  description,
  label = "EVARTI ATELIER",
  current = "",
) =>
  `<section class="page-heading"><div class="container"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Beranda</a>${icon("chevron")}<span>${esc(current || title.replace(/<[^>]*>/g, ""))}</span></nav><div class="heading-layout"><div><span class="eyebrow">${label}</span><h1>${title}</h1><p>${description}</p></div></div></div></section>`;
export const customerFields = () =>
  `${field("Nama lengkap *", "name", "text", 'required maxlength="100" autocomplete="name"')}${field("Email aktif *", "email", "email", 'required maxlength="254" autocomplete="email"')}${field("Nomor WhatsApp *", "whatsapp", "tel", 'required pattern="[+0-9 ()-]{8,20}" autocomplete="tel" placeholder="08xxxxxxxxxx"')}`;
export const errorBox = () =>
  '<div class="form-error" role="alert" tabindex="-1" hidden></div>';
export function helpBanner(data) {
  const wa = data.settings.whatsapp;
  return `<div class="help-banner"><div><span class="eyebrow">${icon("chat")} KURATOR ATELIER</span><h2>Butuh Rekomendasi<br>Preset atau Panduan Warna?</h2><p>Tim kurator Evarti siap membantu menemukan preset dan warna yang sesuai dengan konsep fotomu.</p><a class="button green" href="${wa ? "https://wa.me/" + esc(wa) : "/kontak-panduan.html"}" ${wa ? 'target="_blank" rel="noopener noreferrer"' : ""}>${icon("chat")} ${wa ? "Konsultasi WhatsApp Sekarang" : "Lihat Kontak & Panduan"}</a></div><div>${data.faqs.slice(0, 3).map(faqItem).join("")}</div></div>`;
}
