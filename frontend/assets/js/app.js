import {
  $,
  $$,
  esc,
  isLightroomPreset,
  presetTypes,
  icon,
  api,
  rupiah,
  date,
  cart,
  setCart,
  addToCart,
  notify,
  field,
  formData,
  submitting,
  modal,
  empty,
  localToday,
} from "./shared.js";
import {
  shell,
  productCard,
  featuredPresetCard,
  wireCarousel,
  productPrice,
  lynkPurchaseLink,
  compare,
  wireCompare,
  faqItem,
  heading,
  customerFields,
  errorBox,
  helpBanner,
} from "./components.js";
import { presetComparison } from "./preset-comparisons.js";
const page = document.body.dataset.page;
document.body.classList.add("page-" + page);
const params = new URLSearchParams(location.search);
let data;
const main = $("#main");
const findProduct = () =>
  data.products.find((p) => p.id === params.get("slug"));
const sectionHead = (label, title) =>
  `<div class="section-head"><div><span class="eyebrow">${label}</span><h2>${title}</h2></div></div>`;
const heroPhotos = [
  {
    image: "mobile-1",
    title: "Cahaya dari Jendela",
    description: "Cahaya hangat dari jendela jatuh pada sosok yang duduk di sudut ruangan.",
  },
  {
    image: "home-0",
    title: "Sudut Kamera Analog",
    description: "Kamera dan lensa berjajar di meja kayu, ditemani cahaya alami dan warna cokelat hangat.",
  },
  {
    image: "product-3",
    title: "Jalanan Selepas Hujan",
    description: "Lampu pertokoan memantul di aspal basah saat orang-orang melintas di malam hari.",
  },
  {
    image: "mobile-3",
    title: "Secangkir Kopi",
    description: "Es kopi dalam cangkir keramik di atas meja yang disinari matahari.",
  },
  {
    image: "mobile-6",
    title: "Kamera Saku",
    description: "Kamera saku berwarna perak dan tali kulitnya tergeletak di atas kain berwarna terakota.",
  },
  {
    image: "product-4",
    title: "Potret dalam Cahaya Lembut",
    description: "Potret di dekat jendela dengan cahaya lembut dan palet krem yang hangat.",
  },
  {
    image: "service-0",
    title: "Deretan Negatif Film",
    description: "Potongan negatif film tergantung di atas meja kerja yang diterangi cahaya jingga.",
  },
  {
    image: "event-2",
    title: "Kenangan Cetak",
    description: "Sepasang tangan memegang foto cetak instan, dengan kamera dan secangkir kopi di atas meja.",
  },
  {
    image: "service-2",
    title: "Kamera di Alam Terbuka",
    description: "Kamera di atas tripod menghadap hamparan rumput dengan cahaya hangat menjelang senja.",
  },
];
const instagramPhotos = [
  {
    image: "mobile-2",
    title: "Potret Sehari-hari",
    description: "Potret di dalam ruangan dengan cahaya lembut dan latar bernuansa abu-abu.",
  },
  {
    image: "home-1",
    title: "Kamera di Atas Linen",
    description: "Kamera analog berwarna perak terletak di atas kain linen yang diterangi matahari.",
  },
  {
    image: "mobile-4",
    title: "Pasar Menjelang Malam",
    description: "Cahaya kios dan lampu jalan memantul di jalan pasar yang basah.",
  },
  {
    image: "event-1",
    title: "Suasana Booth Foto",
    description: "Pengunjung berkumpul di sekitar meja pajangan di sebuah booth terbuka.",
  },
];
const sampleTestimonials = [
  {
    quote: "Warna hangatnya lembut. Foto sore jadi terasa seperti hasil kamera film.",
    topic: "Preset film analog",
  },
  {
    quote: "Pantulan lampu di jalan kelihatan lebih hidup, dan detail di bagian gelapnya masih terlihat.",
    topic: "Preset untuk foto malam",
  },
  {
    quote: "Enak dipakai buat foto sehari-hari. Tinggal sesuaikan pencahayaan sedikit.",
    topic: "Preset untuk foto sehari-hari",
  },
];
const homePhotos = new Map([...heroPhotos, ...instagramPhotos].map((photo) => [photo.image, photo]));
const homePhotoButton = (photo, imageAttributes = "", tonePreview = false) =>
  `<button class="home-photo${tonePreview ? " hero-photo" : ""}" type="button" data-home-photo="${photo.image}" aria-label="Lihat foto ${esc(photo.title)}" aria-haspopup="dialog">
    <img src="/assets/img/${photo.image}.webp" alt="" decoding="async" ${imageAttributes}>
    ${tonePreview ? `
      <img class="hero-photo-before" src="/assets/img/${photo.image}.webp" alt="" decoding="async">
      <span class="hero-photo-split" aria-hidden="true"></span>
      <span class="hero-photo-labels" aria-hidden="true"><span>Before</span><span>After</span></span>` : ""}
  </button>`;
const toneLab = () => `<section class="section tone-lab" aria-labelledby="tone-lab-title">
  <div class="container compare-home-inner">
    <div class="compare-text">
      <h2 id="tone-lab-title">Sentuhan Halus Analog<br><i>Dalam Hitungan Detik.</i></h2>
      <p>Bandingkan tampilan monokrom dengan simulasi tone hangat.</p>
    </div>
    ${compare()}
  </div>
</section>`;
function presetPurchaseGuide() {
  const presets = data.products.filter(isLightroomPreset);
  return `<section class="home-buy-guide" aria-labelledby="home-buy-title">
    <div class="container">
      <div class="home-buy-intro">
        <span class="icon-tile">${icon("bag")}</span>
        <div>
          <h2 id="home-buy-title">Cara Membeli Preset</h2>
          <p>Buka detail preset untuk melihat contoh hasil, isi paket, dan kompatibilitas Lightroom.</p>
          ${presets.some((preset) => preset.checkoutUrl) ? '<p>Pilih “Beli di Lynk.id” untuk melanjutkan pembelian di toko Evarti di Lynk.id.</p>' : ""}
          ${presets.some((preset) => !preset.checkoutUrl) ? '<p>Untuk preset dengan tombol “Tambah”, masukkan ke keranjang dan lanjutkan checkout di Evarti. Tautan unduhan dikirim ke email setelah pembayaran terverifikasi.</p>' : ""}
        </div>
      </div>
      <a class="text-link" href="/preset-lightroom.html">Lihat koleksi preset ${icon("arrow")}</a>
    </div>
  </section>`;
}

function renderProductCatalog(presetOnly) {
  const title = presetOnly
    ? "Preset Lightroom.<br><i>Warnai Setiap Ceritamu.</i>"
    : "Panduan Digital.<br><i>Temukan Formula Warnamu.</i>";
  const description = presetOnly
    ? "Temukan preset satuan, paket satu seri, dan bundel khusus. Lihat contoh hasil dan isi paket sebelum memilih presetmu."
    : "Panduan warna iPhone, pengaturan kamera, dan resep tone digicam. Pelajari formula yang pas untuk foto sehari-hari melalui panduan digital pilihan Evarti.";
  const searchLabel = presetOnly ? "Cari preset Lightroom" : "Cari produk digital";
  const placeholder = presetOnly ? "Cari preset…" : "Cari panduan…";
  const collection = data.products.filter((product) => isLightroomPreset(product) === presetOnly);
  const categories = presetOnly
    ? ["Semua", ...presetTypes]
    : ["Semua", "iPhone Preset PDF", "iPhone Setting PDF", "Digicam Setting"];
  let category = presetOnly && presetTypes.includes(params.get("jenis")) ? params.get("jenis") : "Semua";
  main.innerHTML = heading(title, description,
    presetOnly ? "KOLEKSI EVARTI PRESET" : "DIGITAL GUIDES · FORMULA & INSPIRASI",
    presetOnly ? "Preset Lightroom" : "Produk Digital") + `
    <section class="section catalog-section" aria-labelledby="catalog-title">
      <div class="container catalog-layout">
        <aside class="catalog-sidebar" aria-labelledby="catalog-category-title">
          <h2 id="catalog-category-title">Kategori</h2>
          <div class="filters" role="group" aria-label="${presetOnly ? "Jenis preset" : "Kategori produk"}">
            ${categories.map((name) => `<button class="filter" type="button" data-category="${esc(name)}" aria-pressed="${name === category}" aria-controls="product-grid">${esc(name)}</button>`).join("")}
          </div>
          <label class="catalog-search">${icon("search")}<input id="catalog-search" type="search" placeholder="${placeholder}" aria-label="${searchLabel}" value="${esc(params.get("q") || "")}"></label>
        </aside>
        <div class="catalog-results">
          <div class="catalog-meta">
            <div><h2 id="catalog-title">${presetOnly ? "Koleksi Preset Lightroom" : "Katalog Karya Digital"}</h2><p id="result-count" aria-live="polite"></p></div>
            <label class="sort">Urutkan <select id="sort"><option value="default">Pilihan Atelier</option><option value="low">Harga Terendah</option><option value="high">Harga Tertinggi</option><option value="name">Nama A–Z</option></select></label>
          </div>
          <div class="grid three" id="product-grid"></div>
        </div>
      </div>
    </section>
    ${presetOnly ? toneLab() : `
      <section class="section digital-steps" aria-labelledby="digital-steps-title">
        <div class="container center">
          <h2 id="digital-steps-title">Bagaimana Cara Kerjanya?</h2>
          <p>Semua pembelian dilakukan sebagai tamu.</p>
          <div class="grid three steps">
            <article class="step"><span class="icon-tile">${icon("creditCard")}</span><h3>Pembayaran Midtrans</h3><p>Isi data checkout dan alamat email dengan benar, lalu pilih metode pembayaran yang tersedia.</p></article>
            <article class="step"><span class="icon-tile">${icon("mail")}</span><h3>Tautan Melalui Email</h3><p>Setelah pembayaran terverifikasi, tautan unduhan dikirim ke email yang kamu isi saat checkout.</p></article>
            <article class="step"><span class="icon-tile">${icon("book")}</span><h3>Baca &amp; Praktikkan</h3><p>Simpan panduan dan praktikkan formula warna pada fotomu. Tautan berlaku 48 jam dengan 3 kali unduhan.</p></article>
          </div>
        </div>
      </section>`}`;
  const draw = () => {
    const query = $("#catalog-search").value.toLowerCase().trim();
    let products = collection.filter((product) =>
      (category === "Semua" || (presetOnly ? product.presetType : product.category) === category) &&
      [product.name, product.description, ...(product.contents || [])].join(" ").toLowerCase().includes(query),
    );
    const sort = $("#sort").value;
    if (sort === "default" && presetOnly) products.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    if (sort === "low") products.sort((a, b) => a.price - b.price);
    if (sort === "high") products.sort((a, b) => b.price - a.price);
    if (sort === "name") products.sort((a, b) => a.name.localeCompare(b.name));
    $("#product-grid").innerHTML = products.map(productCard).join("") ||
      empty(presetOnly ? "Preset belum ditemukan" : "Panduan belum ditemukan", "Coba kata kunci lain untuk menjelajahi koleksi ini.");
    $("#result-count").textContent = `${products.length} ${presetOnly ? "preset" : "panduan"}`;
  };
  $$("[data-category]").forEach((button) => button.onclick = () => {
    category = button.dataset.category;
    $$("[data-category]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    draw();
  });
  $("#catalog-search").oninput = draw;
  $("#sort").onchange = draw;
  draw();
}
const renderers = {
  index: () => {
    const featuredPresets = data.products.filter((p) => p.featured && isLightroomPreset(p)).slice(0, 3);
    const reviewedPresets = data.products.filter((p) => p.reviewSummary && p.sourceUrl).slice(0, 3);
    main.innerHTML = `
      <section class="home-hero" aria-labelledby="hero-title">
        <div class="container home-hero-layout">
          <figure class="hero-gallery">
            <div class="hero-photo-grid">
              ${heroPhotos.map((photo, index) =>
                homePhotoButton(photo, index === 0 ? 'fetchpriority="high"' : "", true)).join("")}
            </div>
            <figcaption>Pilih foto untuk mencoba perbandingan warna.</figcaption>
          </figure>
          <div class="hero-intro">
            <h1 id="hero-title">Abadikan Cerita.<br><i>Temukan Warnamu.</i></h1>
            <p>Preset Lightroom dan panduan warna.</p>
            <a class="button outline" href="/preset-lightroom.html">Jelajahi Preset</a>
          </div>
        </div>
      </section>
      <section class="home-presets" aria-labelledby="home-presets-title">
        <div class="container">
          <div class="home-section-head">
            <h2 id="home-presets-title">Preset Pilihan</h2>
            <a class="text-link" href="/preset-lightroom.html">Semua preset ${icon("arrow")}</a>
          </div>
          ${featuredPresets.length
            ? `<div class="home-carousel" id="home-preset-rail">${featuredPresets.map(featuredPresetCard).join("")}</div>`
            : `<p>Koleksi preset pilihan segera hadir.</p>`}
        </div>
      </section>
      ${toneLab()}
      <section class="home-testimonials" aria-labelledby="home-testimonials-title">
        <div class="container">
          <div class="home-section-head">
            <h2 id="home-testimonials-title">${reviewedPresets.length ? "Ulasan Preset" : "Contoh Testimoni"}</h2>
          </div>
          <div class="home-carousel" id="home-review-rail">
            ${reviewedPresets.length
              ? reviewedPresets.map((p) => `
                <figure class="home-testimonial">
                  <p class="home-review-summary">${esc(p.reviewSummary)}</p>
                  <figcaption><a href="/detail-produk.html?slug=${encodeURIComponent(p.id)}">${esc(p.name)}</a> · Ringkasan ulasan Lynk.id</figcaption>
                </figure>`).join("")
              : sampleTestimonials.map(({ quote, topic }) => `
              <figure class="home-testimonial">
                <blockquote>“${esc(quote)}”</blockquote>
                <figcaption>${esc(topic)}</figcaption>
              </figure>`).join("")}
          </div>
        </div>
      </section>
      ${presetPurchaseGuide()}
      <section class="home-explore" id="explore" aria-labelledby="home-explore-title">
        <div class="container">
          <h2 id="home-explore-title">Jelajahi Evarti</h2>
          <ul>
            <li><a href="/produk-digital.html"><span class="icon-tile">${icon("book")}</span><span><strong>Produk Digital</strong><small>Panduan iPhone dan resep warna digicam</small></span>${icon("arrow", "explore-arrow")}</a></li>
            ${data.evartiGoesToEnabled ? `<li><a href="/evarti-goes-to.html"><span class="icon-tile">${icon("pin")}</span><span><strong>Evarti Goes To</strong><small>Layanan untuk acara di Yogyakarta</small></span>${icon("arrow", "explore-arrow")}</a></li>` : ""}
            <li><a href="/layanan-tambahan.html"><span class="icon-tile">${icon("camera")}</span><span><strong>Layanan Tambahan</strong><small>Cetak foto, dokumentasi, dan perlengkapan</small></span>${icon("arrow", "explore-arrow")}</a></li>
          </ul>
        </div>
      </section>
      <section class="home-instagram" aria-labelledby="home-instagram-title">
        <div class="container">
          <div class="home-section-head">
            <div>
              <h2 id="home-instagram-title">Instagram Evarti</h2>
              <p>Contoh feed. Pilih foto untuk melihat detailnya.</p>
            </div>
            ${data.settings.instagram ? `<a class="text-link" href="${esc(data.settings.instagram)}" target="_blank" rel="noopener noreferrer">Buka Instagram ${icon("arrow")}</a>` : ""}
          </div>
          <div class="home-instagram-grid">
            ${instagramPhotos.map((photo) => homePhotoButton(photo, 'loading="lazy"')).join("")}
          </div>
        </div>
      </section>`;
    const presetRail = $("#home-preset-rail", main);
    if (presetRail) wireCarousel(presetRail, 32);
    wireCarousel($("#home-review-rail", main), 26);
    $$("[data-home-photo]", main).forEach((button) => {
      button.addEventListener("click", () => {
        const photo = homePhotos.get(button.dataset.homePhoto);
        button.focus({ preventScroll: true });
        const dialog = modal(photo.title, `
          <figure class="home-photo-detail">
            ${button.classList.contains("hero-photo")
              ? compare(`/assets/img/${photo.image}.webp`, { label: photo.title })
              : `<img src="/assets/img/${photo.image}.webp" alt="${esc(photo.title)}">`}
            <figcaption>${esc(photo.description)}</figcaption>
          </figure>`);
        wireCompare(dialog);
      });
    });
  },
  "preset-lightroom": () => renderProductCatalog(true),
  "produk-digital": () => renderProductCatalog(false),
  "detail-produk": () => {
    const p = findProduct();
    if (!p) return notFound("Produk tidak ditemukan.");
    document.title = p.name + " · Evarti Store";
    const collection = isLightroomPreset(p) ? ["preset-lightroom", "Preset Lightroom"] : ["produk-digital", "Produk Digital"];
    const photos = [...new Set([p.image, ...(p.gallery || [])])].filter(Boolean);
    const previews = photos.map((src, index) => ({
      src,
      crop: presetComparison(src),
      label: `${p.name}, foto ${index + 1}`,
      buttonLabel: `Lihat foto ${index + 1}`,
    }));
    if (p.presetType === "Special Bundle") {
      for (const name of p.contents || []) {
        const included = data.products.find((product) => product.name === name && isLightroomPreset(product));
        const src = included && [included.image, ...(included.gallery || [])].find(presetComparison);
        if (src && !previews.some((preview) => preview.src === src)) {
          previews.push({ src, crop: presetComparison(src), label: name, buttonLabel: `Lihat perbandingan ${name}`, example: true });
        }
      }
    }
    const firstComparison = previews.findIndex((preview) => preview.crop);
    const hasGallery = previews.length > 0 && (p.sourceUrl || previews.length > 1 || firstComparison >= 0);
    const renderPreview = ({ src, crop, label, example }) => crop
      ? `${compare(src, { crop, label })}${example ? `<p class="preset-example-label">Contoh dari ${esc(label)}</p>` : ""}`
      : `<img id="preset-photo" src="${esc(src)}" alt="${esc(label)}" width="960" height="960">`;
    main.innerHTML = `
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Beranda</a>${icon("chevron")}<a href="/${collection[0]}.html">${collection[1]}</a>${icon("chevron")}<span>${esc(p.name)}</span></nav>
        <section class="section detail-layout">
          <div>
            ${hasGallery ? `
              <figure class="preset-gallery">
                <div id="preset-preview">${renderPreview(previews[0])}</div>
                ${previews.length > 1 ? `<div class="preset-thumbnails" role="group" aria-label="Galeri ${esc(p.name)}">
                  ${previews.map(({ src, crop, buttonLabel }, index) => `<button type="button" data-preset-photo="${index}"
                    aria-label="${esc(buttonLabel)}" ${crop ? 'data-comparison-thumbnail' : ""} aria-pressed="${index === 0}">
                    <img src="${esc(src)}" alt="" width="76" height="76" loading="lazy">
                  </button>`).join("")}
                </div>` : ""}
                ${firstComparison >= 0 ? `<button type="button" class="text-link preset-compare-link" id="show-preset-comparison" ${firstComparison === 0 ? "hidden" : ""}>
                  Coba slider sebelum dan sesudah ${icon("arrow")}
                </button>` : ""}
              </figure>` : `${compare(p.image)}<div class="notice">${icon("eye")} Simulasi nuansa warna. Hasil akhir menyesuaikan pencahayaan dan karakter foto asli.</div>`}
          </div>
          <div>
            <span class="eyebrow">${esc(p.presetType || p.category)}</span>
            <h1>${esc(p.name)}</h1>
            <p class="detail-description">${esc(p.description)}</p>
            <div class="detail-info">${icon("folder")}<div><strong>ISI PRODUK</strong>${esc(p.format)}
              ${p.contents?.length ? `<ul class="preset-contents">${p.contents.map((name) => `<li>${esc(name)}</li>`).join("")}</ul>` : ""}
            </div></div>
            <div class="detail-info">${icon("check")}<div><strong>KOMPATIBILITAS</strong>${esc(p.compatibility)}</div></div>
            ${p.checkoutUrl ? "" : `<div class="detail-info">${icon("mail")}<div><strong>PENGIRIMAN</strong>Tautan unduhan hanya melalui email setelah pembayaran terverifikasi.</div></div>`}
            <div class="detail-price">${productPrice(p)}</div>
            <div class="actions">
              ${p.checkoutUrl ? lynkPurchaseLink(p, "button") : `
                <button class="button" data-buy="${esc(p.id)}">${icon("bag")} Beli Sekarang</button>
                <button class="button outline" data-add="${esc(p.id)}">Tambah ke Keranjang</button>`}
            </div>
            <div class="notice">${icon("shield")} ${p.checkoutUrl
              ? "Harga dan metode pembayaran yang berlaku ditampilkan di Lynk.id."
              : "Checkout tamu, tanpa akun. Tautan unduhan berlaku 48 jam dan maksimal 3 unduhan per produk."}</div>
          </div>
        </section>
        ${p.reviewSummary ? `<section class="section preset-review"><div class="panel"><h2>Ulasan Produk</h2>
          <p>${esc(p.reviewSummary)}</p>
          <a class="text-link" href="${esc(p.sourceUrl)}" target="_blank" rel="noopener noreferrer">Lihat ulasan di Lynk.id ${icon("arrow")}</a>
        </div></section>` : ""}
        ${p.checkoutUrl ? "" : `<section class="section"><div class="panel"><h2>Panduan Penggunaan</h2><div class="grid three steps"><div class="step"><h3>Unduh & Simpan</h3><p>Buka email dari Evarti, lalu simpan semua file di perangkatmu sebelum tautan kedaluwarsa.</p></div><div class="step"><h3>Ikuti Panduan</h3><p>Impor preset sesuai format ke Lightroom, atau ikuti formula pengaturan di panduan PDF.</p></div><div class="step"><h3>Racik Ceritamu</h3><p>Sesuaikan exposure dan white balance pada fotomu untuk hasil yang paling natural.</p></div></div></div></section>`}
      </div>`;
    if (hasGallery) {
      const galleryButtons = $$("[data-preset-photo]", main);
      const preview = $("#preset-preview", main);
      const compareLink = $("#show-preset-comparison", main);
      const showPhoto = (index) => {
        preview.innerHTML = renderPreview(previews[index]);
        wireCompare(preview);
        galleryButtons.forEach((item, i) => item.setAttribute("aria-pressed", String(i === index)));
        if (compareLink) compareLink.hidden = Boolean(previews[index].crop);
      };
      galleryButtons.forEach((button, i) => button.addEventListener("click", () => showPhoto(i)));
      if (compareLink) compareLink.addEventListener("click", () => {
        showPhoto(firstComparison);
        $("[data-compare]", preview).focus();
      });
    }
  },
  "evarti-goes-to": () => {
    if (!data.evartiGoesToEnabled) {
      location.replace("/");
      return;
    }
    main.innerHTML =
      heading(
        "Evarti Goes To:<br><i>Layanan Area Yogyakarta.</i>",
        "Layanan lokal Evarti untuk kebutuhan acara dan kegiatan di area Yogyakarta. Hubungi kurator untuk membahas layanan, lokasi, dan jadwal yang kamu butuhkan.",
        "LAYANAN LOKAL · AREA YOGYAKARTA",
        "Evarti Goes To",
      ) +
      `<section class="section soft"><div class="container" style="margin-bottom:28px"><a class="button" href="/kontak-panduan.html">${icon("chat")} Diskusikan Kebutuhan Acaramu</a></div><div class="container grid four">${[
        [
          "camera",
          "Test-Shoot Kamera",
          "Kenali karakter kamera sebelum memilih.",
        ],
        [
          "palette",
          "Konsultasi Tone",
          "Temukan warna yang cocok dengan ceritamu.",
        ],
        [
          "aperture",
          "Temu Komunitas",
          "Berbagi inspirasi dengan pencinta fotografi.",
        ],
        ["print", "Print Corner", "Bawa pulang kenangan dalam bentuk cetak."],
      ]
        .map(
          ([i, t, p]) =>
            `<div class="event-benefit"><span class="icon-tile">${icon(i)}</span><div><h3>${t}</h3><p>${p}</p></div></div>`,
        )
        .join(
          "",
        )}</div></section><section class="section"><div class="container"><div class="section-head"><div><span class="eyebrow">AGENDA LAYANAN LOKAL</span><h2>Jadwal Kegiatan di Yogyakarta</h2></div><div class="filters"><button class="filter" data-event-filter="upcoming" aria-pressed="true">Mendatang</button><button class="filter" data-event-filter="past" aria-pressed="false">Selesai</button></div></div><div id="events"></div></div></section><section class="section soft"><div class="container">${helpBanner(data)}</div></section>`;
    const draw = (filter) => {
      const events = data.booth_events
        .filter((e) =>
          filter === "past" ? e.end < localToday() : e.end >= localToday(),
        )
        .sort((a, b) =>
          filter === "past"
            ? b.start.localeCompare(a.start)
            : a.start.localeCompare(b.start),
        );
      $("#events").innerHTML =
        events
          .map(
            (e) =>
              `<article class="card event-card"><div class="event-date"><small>${new Intl.DateTimeFormat("id-ID", { month: "short" }).format(new Date(e.start))}</small><strong>${Number(e.start.slice(-2))}</strong><small>${e.start.slice(0, 4)}</small></div><div><span class="pill ${filter === "past" ? "" : "success"}"><span class="dot"></span>${filter === "past" ? "Selesai" : "Mendatang"} · ${esc(e.city)}</span><h3>${esc(e.name)}</h3><p>${icon("pin")} ${esc(e.location)} · ${esc(e.address)}</p><p>${date(e.start)} – ${date(e.end)} · ${esc(e.time)}</p></div><div class="actions"><button class="button small" data-event-detail="${esc(e.id)}">Lihat Detail ${icon("arrow")}</button><a class="button outline small" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.location)}" target="_blank" rel="noopener noreferrer">${icon("pin")} Petunjuk Arah</a></div></article>`,
          )
          .join("") ||
        empty(
          filter === "past" ? "Belum ada agenda selesai di Yogyakarta" : "Belum ada jadwal mendatang di Yogyakarta",
          "Evarti Goes To saat ini hanya melayani area Yogyakarta. Hubungi kurator untuk informasi lokasi dan jadwal.",
        ) + '<div class="actions" style="justify-content:center;margin-top:20px"><a class="button outline" href="/kontak-panduan.html">Hubungi Kurator</a></div>';
      $$("[data-event-detail]").forEach(
        (b) => (b.onclick = () => eventModal(b.dataset.eventDetail)),
      );
    };
    $$("[data-event-filter]").forEach(
      (b) =>
        (b.onclick = () => {
          $$("[data-event-filter]").forEach((x) =>
            x.setAttribute("aria-pressed", String(x === b)),
          );
          draw(b.dataset.eventFilter);
        }),
    );
    draw("upcoming");
    if (params.get("event")) eventModal(params.get("event"));
  },
  "layanan-tambahan": () => {
    main.innerHTML =
      heading(
        "Perjalanan Kreasi Tanpa Jeda,<br><i>Dirawat dengan Hangat.</i>",
        "Dari properti hingga hasil cetak, kami membantu setiap langkah dalam cerita visualmu. Pilih layanan dan ajukan kebutuhanmu untuk dikonfirmasi oleh kurator.",
        "CURATED SERVICES · EVARTI ATELIER",
        "Layanan Tambahan & Bantuan",
      ) +
      `<section class="section"><div class="container">${sectionHead("LITTLE DETAILS, MEANINGFUL STORIES", "Layanan Tambahan Terkurasi")}<div class="grid three">${data.services.map((s) => `<article class="card service-card">${s.image ? `<img class="summary-image" src="${esc(s.image)}" alt="Ilustrasi ${esc(s.name)}" loading="lazy" width="600" height="400">` : `<span class="icon-tile">${icon(s.icon)}</span>`}<h3>${esc(s.name)}</h3><p>${esc(s.description)}</p><div class="detail-price" style="font-size:22px">${rupiah(s.price)} <small class="muted">${esc(s.unit)}</small></div><button class="button outline full" data-service="${esc(s.id)}">Ajukan Layanan ${icon("arrow")}</button></article>`).join("")}</div><div class="notice">${icon("truck")} Printing dan perlengkapan dapat dikirim ke luar kota. Harga akhir, jadwal, dan ongkir dikonfirmasi manual oleh admin.</div></div></section><section class="section soft"><div class="container">${helpBanner(data)}</div></section>`;
    $$("[data-service]").forEach(
      (b) => (b.onclick = () => serviceModal(b.dataset.service)),
    );
    if (params.get("service")) serviceModal(params.get("service"));
  },
  "kontak-panduan": () => {
    main.innerHTML =
      heading(
        "Ada Cerita yang<br><i>Ingin Kamu Tanyakan?</i>",
        "Temukan panduan pembelian, jawaban atas pertanyaan umum, atau hubungi kurator untuk bantuan yang lebih personal.",
        "HELP DESK · WE ARE HERE FOR YOU",
        "Kontak & Panduan",
      ) +
      `<section class="section"><div class="container contact-grid"><article class="panel contact-card"><span class="icon-tile">${icon("chat")}</span><h3>Mari Ngobrol dengan Kurator</h3><p>Butuh rekomendasi warna, panduan preset, atau bantuan pesanan? Hubungi tim Evarti melalui kontak resmi.</p>${data.settings.whatsapp ? `<a class="button green" href="https://wa.me/${esc(data.settings.whatsapp)}" target="_blank" rel="noopener noreferrer">${icon("chat")} WhatsApp Evarti</a>` : '<div class="notice">Kontak WhatsApp belum dicantumkan. Admin dapat memperbaruinya melalui pengaturan toko.</div>'}${data.settings.email ? `<a class="text-link" href="mailto:${esc(data.settings.email)}">${icon("mail")} ${esc(data.settings.email)}</a>` : ""}${data.settings.instagram ? `<a class="text-link" href="${esc(data.settings.instagram)}" target="_blank" rel="noopener noreferrer">Instagram Evarti ${icon("arrow")}</a>` : ""}</article><article class="panel contact-card"><span class="icon-tile">${icon("download")}</span><h3>Belum Menerima File?</h3><p>Periksa folder spam dan pastikan alamat email checkout benar. Gunakan email dan nomor pesanan yang sama untuk meminta tautan unduhan baru.</p><a class="button outline" href="/kirim-ulang-tautan.html">${icon("mail")} Kirim Ulang Tautan</a><div class="notice">${icon("shield")} Produk digital dikirim hanya melalui email. Kami tidak meminta kata sandi atau OTP untuk mengirimkan file.</div></article></div></section><section class="section soft"><div class="container faq-layout"><aside class="faq-sidebar"><h3>Panduan Atelier</h3><div class="filters" role="group" aria-label="Kategori bantuan">${["Semua", "Produk Digital", "Layanan"].map((c, i) => `<button class="filter" data-faq-category="${c}" aria-pressed="${!i}">${c}</button>`).join("")}</div></aside><div><div class="section-head"><div><span class="eyebrow">FREQUENTLY ASKED</span><h2>Pertanyaan Umum</h2></div></div><label class="catalog-search">${icon("search")}<input type="search" id="faq-search" placeholder="Cari jawaban untuk pertanyaanmu…" aria-label="Cari pertanyaan umum"></label><div id="faq-list" style="margin-top:20px"></div></div></div></section>`;
    let category = "Semua";
    const draw = () => {
      const query = $("#faq-search").value.toLowerCase().trim();
      $("#faq-list").innerHTML =
        data.faqs
          .filter(
            (f) =>
              (category === "Semua" || category === f.category) &&
              (f.question + " " + f.answer).toLowerCase().includes(query),
          )
          .map(faqItem)
          .join("") ||
        empty(
          "Jawaban belum ditemukan",
          "Coba kata kunci lain atau hubungi kurator.",
        );
    };
    $("#faq-search").oninput = draw;
    $$("[data-faq-category]").forEach(
      (b) =>
        (b.onclick = () => {
          category = b.dataset.faqCategory;
          $$("[data-faq-category]").forEach((x) =>
            x.setAttribute("aria-pressed", String(x === b)),
          );
          draw();
        }),
    );
    draw();
  },
  keranjang: () => {
    const products = cart()
      .map((id) => data.products.find((p) => p.id === id))
      .filter((product) => product && !product.checkoutUrl);
    const collectionHref = products.length && products.every(isLightroomPreset) ? "/preset-lightroom.html" : "/produk-digital.html";
    main.innerHTML =
      heading(
        "Keranjang <i>Ceritamu.</i>",
        "Tinjau koleksi pilihanmu sebelum melanjutkan ke checkout. Produk digital akan dikirim lewat email setelah pembayaran terverifikasi.",
        "YOUR CURATED COLLECTION",
        "Keranjang Belanja",
      ) +
      `<section class="section"><div class="container">${products.length ? `<div class="booking-layout"><div class="panel">${products.map((p) => `<article class="cart-item"><img src="${esc(p.image)}" alt="" width="86" height="80"><div><h3><a href="/detail-produk.html?slug=${esc(p.id)}">${esc(p.name)}</a></h3><p>${esc(p.category)}</p><strong>${rupiah(p.price)}</strong></div><button class="icon-button" data-remove="${esc(p.id)}" aria-label="Hapus ${esc(p.name)} dari keranjang">${icon("trash")}</button></article>`).join("")}<a class="text-link" href="${collectionHref}">Lanjut Jelajahi Koleksi ${icon("arrow")}</a></div><aside class="panel summary"><h2>Ringkasan Koleksi</h2><div class="summary-line"><span>Preset & produk digital</span><strong>${products.length} koleksi</strong></div><div class="summary-line"><span>Pengiriman</span><strong>Tautan via Email</strong></div><div class="summary-line summary-total"><span>Total</span><strong>${rupiah(products.reduce((n, p) => n + p.price, 0))}</strong></div><a class="button full" href="/checkout.html">Lanjut ke Checkout ${icon("arrow")}</a><div class="notice">${icon("shield")} Checkout sebagai tamu. Tanpa akun pelanggan.</div></aside></div>` : `${empty("Keranjangmu Masih Kosong", "Mulai dari satu warna yang paling kamu suka.")}<div class="actions" style="margin-top:24px"><a class="button" href="/preset-lightroom.html">Jelajahi Preset Lightroom ${icon("arrow")}</a><a class="button outline" href="/produk-digital.html">Jelajahi Produk Digital ${icon("arrow")}</a></div>`}</div></section>`;
    $$("[data-remove]").forEach(
      (b) =>
        (b.onclick = () => {
          setCart(cart().filter((id) => id !== b.dataset.remove));
          renderers.keranjang();
          notify("Produk dihapus dari keranjang.");
        }),
    );
  },
  checkout: () => {
    const products = cart()
      .map((id) => data.products.find((p) => p.id === id))
      .filter((product) => product && !product.checkoutUrl);
    if (!products.length) {
      location.replace("/keranjang.html");
      return;
    }
    const simulated = data.paymentMode === "simulation";
    main.innerHTML =
      heading(
        "Satu Langkah Menuju<br><i>Warna Ceritamu.</i>",
        "Checkout sebagai tamu. Pastikan emailmu benar, karena tautan unduhan hanya akan dikirim ke alamat tersebut.",
        "GUEST CHECKOUT · SECURE PAYMENT",
        "Checkout",
      ) +
      `<section class="section"><div class="container booking-layout"><form class="panel" id="checkout-form"><h2>Data Pembeli</h2>${errorBox()}${customerFields()}${field("Konfirmasi email *", "confirmEmail", "email", 'required maxlength="254" autocomplete="email"')}<div class="notice">${icon("mail")} Produk digital tidak dikirim melalui WhatsApp. Pastikan kedua alamat email sama dan dapat diakses.</div><label class="check-label"><input type="checkbox" name="consent" required><span>Saya memahami kompatibilitas produk dan menyetujui <a class="rust" href="/syarat-ketentuan.html" target="_blank">syarat pembelian</a>.</span></label>${simulated ? `<div class="notice">${icon("eye")} Mode simulasi aktif. Kamu dapat mencoba halaman berhasil tanpa pembayaran, email, atau pengiriman file produk.</div>` : !data.paymentsEnabled ? `<div class="notice">${icon("clock")} Pembayaran belum diaktifkan. Pesanan dapat diproses setelah admin menghubungkan Midtrans.</div>` : ""}<button class="button full" type="submit">${icon(simulated ? "check" : "shield")} ${simulated ? "Buat Pesanan Simulasi" : "Lanjut Pembayaran Midtrans"}</button><p class="muted center" style="font-size:10px;margin-top:14px">${simulated ? "Pratinjau alur checkout · Tidak ada pembayaran nyata." : "Metode pembayaran mengikuti yang tersedia di akun Midtrans Evarti."}</p></form><aside class="panel summary"><h2>Ringkasan Pesanan</h2>${products.map((p) => `<div class="summary-line"><span>${esc(p.name)}</span><strong>${rupiah(p.price)}</strong></div>`).join("")}<div class="summary-line summary-total"><span>Total</span><strong>${rupiah(products.reduce((n, p) => n + p.price, 0))}</strong></div><div class="notice green">${icon("download")} Tautan unduhan berlaku 48 jam, maksimal 3 unduhan per produk. Simpan file setelah mengunduh.</div></aside></div></section>`;
    const form = $("#checkout-form");
    form.onsubmit = (e) => {
      e.preventDefault();
      submitting(form, async () => {
        const b = formData(form);
        if (b.email.toLowerCase() !== b.confirmEmail.toLowerCase())
          throw Error("Konfirmasi email harus sama dengan email pembeli.");
        const result = await api("/orders", {
          method: "POST",
          body: JSON.stringify({ ...b, items: products.map((p) => p.id) }),
        });
        sessionStorage.setItem(
          "evarti-order",
          JSON.stringify({ id: result.id, token: result.accessToken }),
        );
        location.href = result.redirectUrl || result.paymentUrl;
      });
    };
  },
  "kirim-ulang-tautan": () => {
    main.innerHTML =
      heading(
        "Mari Temukan Kembali<br><i>Warna Pilihanmu.</i>",
        "Masukkan email yang digunakan saat checkout dan nomor pesanan. Jika cocok dengan pesanan lunas, tautan baru dikirim ke email yang sama.",
        "DIGITAL DELIVERY · RESEND LINK",
        "Kirim Ulang Tautan",
      ) +
      `<section class="section"><div class="container"><form class="panel" id="resend-form" style="max-width:600px;margin:auto"><h2>Kirim Ulang Tautan</h2>${errorBox()}${field("Email saat checkout *", "email", "email", 'required autocomplete="email" maxlength="254"')}${field("Nomor pesanan *", "orderId", "text", 'required maxlength="128" placeholder="EV-…"')}<button class="button full" type="submit">${icon("mail")} Kirim Ulang ke Email</button><div class="notice">${icon("shield")} Tautan dikirim hanya ke alamat email yang terhubung dengan pesanan. Periksa folder spam setelah mengajukan.</div></form></div></section>`;
    const form = $("#resend-form");
    form.onsubmit = (e) => {
      e.preventDefault();
      submitting(form, async () => {
        const r = await api("/downloads/resend", {
          method: "POST",
          body: JSON.stringify(formData(form)),
        });
        form.innerHTML = `<span class="icon-tile">${icon("mail")}</span><h2 style="margin-top:20px">Periksa Emailmu</h2><p>${esc(r.message)}</p><a class="text-link" href="/kontak-panduan.html">Butuh bantuan? ${icon("arrow")}</a>`;
      });
    };
  },
  "pesanan-selesai": async () => {
    let saved = {};
    try {
      saved = JSON.parse(sessionStorage.getItem("evarti-order") || "{}");
    } catch {}
    const id = params.get("id") || params.get("order_id") || saved.id,
      token = params.get("token") || saved.token;
    if (!id || !token)
      return notFound(
        "Tautan pesanan tidak lengkap. Silakan buka tautan dari halaman pembayaran.",
      );
    const order = await api(
      `/orders/${encodeURIComponent(id)}?token=${encodeURIComponent(token)}`,
    );
    const simulated = order.status === "simulated";
    const paid = order.status === "paid";
    const complete = simulated || paid;
    const sent = order.emailStatus === "sent";
    if (complete) setCart([]);
    const title = simulated
      ? "Pesanan Berhasil!"
      : paid
        ? "Pembayaran Terverifikasi."
        : "Menunggu Pembayaran.";
    const message = simulated
      ? `Terima kasih, ${esc(order.name || "teman Evarti")}. Pesananmu berhasil dicatat dalam mode simulasi.`
      : paid
        ? sent
          ? `Tautan unduhan telah dikirim ke <strong>${esc(order.email)}</strong>. Periksa kotak masuk dan folder spam.`
          : order.emailStatus === "preview"
            ? "Email tersimpan di outbox privat mode pengembangan. Belum ada email yang dikirim ke penerima."
            : "Email sedang diproses. Muat ulang halaman beberapa saat lagi. Hubungi admin jika email belum diterima."
        : "Pembayaran belum terverifikasi. Status akan berubah setelah notifikasi Midtrans diterima.";
    main.innerHTML = `<section class="section"><div class="container"><div class="panel status-panel"><span class="icon-tile">${icon(complete ? "check" : "clock")}</span>${simulated ? '<div><span class="pill">Simulasi Checkout</span></div>' : ""}<span class="eyebrow" style="justify-content:center;margin-top:20px">${esc(order.id)}</span><h1>${title}</h1><p>${message}</p>${(order.items || []).map((item) => `<div class="summary-line"><span>${esc(item.name)}</span><strong>${rupiah(item.price)}</strong></div>`).join("")}<div class="summary-line summary-total"><span>Total pesanan</span><strong>${rupiah(order.total)}</strong></div><div class="summary-line"><span>Status</span><strong>${simulated ? "Berhasil (simulasi)" : esc(statusLabel(order.status))}</strong></div><div class="actions">${!complete && order.paymentUrl ? `<a class="button" href="${esc(order.paymentUrl)}">Lanjut Pembayaran</a>` : ""}${simulated ? '<a class="button" href="/produk-digital.html">Jelajahi Produk Lain</a>' : '<a class="button secondary" href="/kirim-ulang-tautan.html">Kirim Ulang Tautan</a>'}<button class="button outline" data-refresh>Muat Ulang Status</button></div><div class="notice">${icon(simulated ? "eye" : "mail")} ${simulated ? "Ini adalah simulasi. Tidak ada pembayaran yang ditagihkan, email yang dikirim, atau file produk yang diberikan." : "Unduhan produk disediakan hanya melalui email."}</div></div></div></section>`;
    $("[data-refresh]").onclick = () => location.reload();
  },
  "kebijakan-privasi": () =>
    legal("Kebijakan <i>Privasi.</i>", [
      ["Data yang kami gunakan", "Kami menggunakan nama, email, dan nomor WhatsApp untuk memproses pesanan produk digital dan pengajuan layanan. Layanan yang memerlukan pengiriman juga menggunakan alamat pelanggan."],
      ["Pembayaran dan email", "Pembayaran produk digital diproses oleh Midtrans. Tautan unduhan dikirim melalui penyedia email ke alamat checkout. Kami tidak menyimpan PIN, kata sandi, OTP, atau detail kartu pembayaran."],
      ["Cookie dan penyimpanan browser", "Keranjang disimpan di browser perangkatmu. Cookie sesi hanya digunakan untuk login pengelola. Pelanggan tidak memerlukan akun untuk checkout."],
      ["Pertanyaan dan permintaan data", "Untuk meminta koreksi, informasi, atau penghapusan data, hubungi admin melalui halaman Kontak & Panduan. Permintaan ditinjau sesuai kebutuhan penyelesaian transaksi dan retensi yang berlaku."],
    ]),
  "syarat-ketentuan": () =>
    legal("Syarat & <i>Ketentuan.</i>", [
      ["Pembelian produk digital", "Periksa isi paket dan kompatibilitas sebelum checkout. Harga final tertera di ringkasan checkout. Pelanggan membeli sebagai tamu dan wajib mengisi alamat email yang benar."],
      ["Pengiriman dan lisensi", "Tautan produk digital dikirim hanya melalui email setelah pembayaran terverifikasi. Tautan berlaku 48 jam dengan maksimal 3 unduhan per produk dan dapat diminta ulang dengan email serta nomor pesanan yang sama. File untuk penggunaan pribadi dan tidak boleh dijual atau dibagikan ulang."],
      ["Pengajuan layanan", "Kebutuhan, jadwal, harga akhir, ongkos kirim jika diperlukan, dan instruksi pembayaran layanan dikonfirmasi oleh admin sebelum pelanggan membayar."],
      ["Perubahan dan kendala", "Hubungi admin untuk perubahan jadwal layanan, pembatalan, kendala file, atau permintaan pengembalian dana. Ketentuan yang berlaku disepakati sebelum transaksi."],
      ["Data contoh dan materi referensi", "Katalog dan jadwal awal merupakan data contoh dari referensi desain. Admin perlu memperbarui foto, harga, acara, kontak, dan materi produk sebelum toko dioperasikan."],
    ]),
  404: () => notFound(),
};
function legal(title, sections) {
  main.innerHTML =
    heading(
      title,
      "Informasi untuk pengalaman berbelanja dan menyewa yang jelas, aman, dan nyaman.",
      "EVARTI STORE · INFORMASI PELANGGAN",
    ) +
    `<section class="section"><div class="container legal">${sections.map(([h, p]) => `<h2>${h}</h2><p>${p}</p>`).join("")}<a class="text-link" href="/kontak-panduan.html">Hubungi Kurator ${icon("arrow")}</a></div></section>`;
}
function notFound(message = "Halaman yang kamu cari belum ditemukan.") {
  main.innerHTML = `<section class="section"><div class="container"><div class="panel status-panel"><span class="eyebrow" style="justify-content:center">A LITTLE DETOUR</span><h1>Sepertinya Kita<br><i>Berbeda Halaman.</i></h1><p>${esc(message)}</p><a class="button" href="/">Kembali ke Beranda ${icon("arrow")}</a></div></div></section>`;
}
export function statusLabel(s) {
  return (
    {
      pending: "Menunggu konfirmasi",
      approved: "Disetujui",
      active: "Sedang berjalan",
      completed: "Selesai",
      rejected: "Ditolak",
      cancelled: "Dibatalkan",
      paid: "Lunas",
      simulated: "Simulasi",
      expire: "Kedaluwarsa",
      deny: "Pembayaran ditolak",
      cancel: "Dibatalkan",
      payment_error: "Pembayaran bermasalah",
    }[s] || s
  );
}
function eventModal(id) {
  const e = data.booth_events.find((e) => e.id === id);
  if (!e) return;
  modal(
    e.name,
    `<span class="pill">${esc(e.city)} · ${e.end < localToday() ? "Selesai" : "Mendatang"}</span><p style="margin:20px 0">${esc(e.description)}</p><div class="event-details">${icon("calendar")} ${date(e.start)} – ${date(e.end)}<br>${esc(e.time)}</div><div class="event-details">${icon("pin")} ${esc(e.location)} · ${esc(e.address)}</div><div class="notice">${icon("chat")} Datang ke booth untuk konsultasi preset, kegiatan fotografi, dan temu komunitas. Hubungi kurator untuk informasi kegiatan dan jadwal.</div><div class="actions"><a class="button" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.location)}" target="_blank" rel="noopener noreferrer">${icon("pin")} Buka Peta</a><a class="button outline" href="/produk-digital.html">Jelajahi Produk Digital</a></div>`,
  );
}
function serviceModal(id) {
  const s = data.services.find((s) => s.id === id);
  if (!s) return;
  const dialog = modal(
    "Ajukan " + s.name,
    `<p style="margin-bottom:20px">${esc(s.description)} Mulai ${rupiah(s.price)}${esc(s.unit)}. Harga akhir dikonfirmasi admin.</p><form id="service-form">${errorBox()}${customerFields()}<label class="field">Kebutuhan & jadwal *<textarea name="notes" required maxlength="2000" placeholder="Jumlah, tanggal, dan kebutuhan layanan…"></textarea></label><label class="field">Alamat jika perlu pengiriman<textarea name="address" maxlength="1500" placeholder="Alamat lengkap pengiriman, termasuk luar kota"></textarea></label><button class="button full" type="submit">Kirim Pengajuan ${icon("arrow")}</button></form>`,
  );
  const form = $("#service-form", dialog);
  form.onsubmit = (e) => {
    e.preventDefault();
    submitting(form, async () => {
      const r = await api("/service-requests", {
        method: "POST",
        body: JSON.stringify({ ...formData(form), serviceId: id }),
      });
      form.innerHTML = `<div class="notice green">${icon("check")} Pengajuan ${esc(r.id)} diterima. Admin akan menghubungimu untuk konfirmasi.</div><button class="button full" type="button" data-done>Selesai</button>`;
      $("[data-done]", form).onclick = () => dialog.close();
    });
  };
}
try {
  data = await api("/catalog");
  const savedItems = cart();
  const availableItems = savedItems.filter((id) => data.products.some((p) => p.id === id && !p.checkoutUrl));
  if (availableItems.length !== savedItems.length) setCart(availableItems);
  shell(page, data);
  await (renderers[page] || renderers["404"])();
  wireCompare();
  document.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]"),
      buy = e.target.closest("[data-buy]");
    if (add) addToCart(add.dataset.add);
    if (buy) {
      addToCart(buy.dataset.buy);
      location.href = "/checkout.html";
    }
  });
} catch (e) {
  main.innerHTML = `<section class="section"><div class="container"><div class="panel status-panel"><h1>Atelier Sedang<br><i>Menyiapkan Cerita.</i></h1><p>${esc(e.message)}</p><a class="button" href="/">Muat Ulang Beranda</a></div></div></section>`;
}
