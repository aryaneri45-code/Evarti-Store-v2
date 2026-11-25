import {
  newId,
  $,
  $$,
  esc,
  icon,
  presetTypes,
  api,
  rupiah,
  date,
  notify,
  field,
  formData,
  formError,
  submitting,
  modal,
  empty,
} from "./shared.js";
import { errorBox } from "./components.js";
const main = $("#main");
document.body.classList.add("admin-body");
const statuses = {
  pending: "Menunggu konfirmasi",
  approved: "Disetujui",
  active: "Sedang berjalan",
  completed: "Selesai",
  rejected: "Ditolak",
  cancelled: "Dibatalkan",
  paid: "Lunas",
  simulated: "Simulasi",
  payment_error: "Pembayaran bermasalah",
  expire: "Kedaluwarsa",
  deny: "Ditolak",
  cancel: "Dibatalkan",
};
const badge = (status) =>
  `<span class="pill ${["paid", "approved", "active", "completed"].includes(status) ? "success" : ""}"><span class="dot"></span>${esc(statuses[status] || status)}</span>`;
const modules = {
  overview: ["Ringkasan & Metrik", "aperture"],
  orders: ["Pesanan Produk Digital", "folder"],
  products: ["Produk Digital", "palette"],
  booth_events: ["Agenda Evarti Goes To", "calendar"],
  services: ["Layanan Tambahan", "bag"],
  service_requests: ["Pengajuan Layanan", "chat"],
  faqs: ["Panduan & FAQ", "folder"],
  settings: ["Pengaturan Toko", "settings"],
  admin_audit_logs: ["Audit Log", "shield"],
  admins: ["Akun Pengelola", "user"],
};
let admin,
  current,
  records = [],
  selected,
  filter = "all",
  search = "";
function heading(title, desc = "", action = "") {
  return `<div class="admin-heading"><div><span class="eyebrow">KATALOG & OPERASIONAL ${icon("chevron")} ${esc(title)}</span><h1>${esc(title)}</h1>${desc ? `<p>${desc}</p>` : ""}</div>${action}</div>`;
}
function toolbar(filters = true) {
  return `<div class="admin-toolbar">${
    filters
      ? `<div class="filters" role="group" aria-label="Filter status pengajuan">${[
          ["all", "Semua"],
          ["pending", "Perlu Konfirmasi"],
          ["approved", "Disetujui"],
          ["active", "Sedang Berjalan"],
          ["completed", "Selesai"],
          ["rejected", "Ditolak"],
          ["cancelled", "Dibatalkan"],
        ]
          .map(
            ([v, t]) =>
              `<button class="filter" data-filter="${v}" aria-pressed="${filter === v}">${t}</button>`,
          )
          .join("")}</div>`
      : ""
  }<label class="catalog-search">${icon("search")}<input id="admin-search" type="search" aria-label="Cari data" placeholder="Cari nomor, nama, atau email…" value="${esc(search)}"></label><button class="button secondary small" id="export">${icon("download")} Ekspor CSV</button></div>`;
}
function wireToolbar(draw) {
  $("#admin-search").oninput = (e) => {
    search = e.target.value;
    draw();
  };
  $$("[data-filter]").forEach(
    (b) =>
      (b.onclick = () => {
        filter = b.dataset.filter;
        $$("[data-filter]").forEach((x) =>
          x.setAttribute("aria-pressed", String(x === b)),
        );
        draw();
      }),
  );
  $("#export").onclick = () => exportCSV(filtered());
}
function filtered() {
  return records.filter(
    (r) =>
      (filter === "all" || r.status === filter) &&
      JSON.stringify(r).toLowerCase().includes(search.toLowerCase().trim()),
  );
}
function exportCSV(rows) {
  if (!rows.length) return notify("Belum ada data untuk diekspor.");
  const keys = [...new Set(rows.flatMap(Object.keys))].filter(
    (k) =>
      ![
        "passwordHash",
        "accessToken",
        "filePath",
      ].includes(k),
  );
  const cell = (x) => {
    const value = typeof x === "object" ? JSON.stringify(x) : String(x ?? "");
    return (
      '"' +
      (/^[=+@\-\t\r]/.test(value) ? "'" : "") +
      value.replaceAll('"', '""') +
      '"'
    );
  };
  const blob = new Blob(
    [
      "\uFEFF" +
        [
          keys.map(cell).join(","),
          ...rows.map((r) => keys.map((k) => cell(r[k])).join(",")),
        ].join("\r\n"),
    ],
    { type: "text/csv;charset=utf-8" },
  );
  const url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = `evarti-${current}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function login() {
  main.innerHTML = `<div class="admin-login"><aside class="login-art"><div class="login-art-copy"><span class="eyebrow">EVARTI ATELIER · BACKOFFICE</span><h1>Di Balik Setiap<br><i>Cerita Visual.</i></h1><p>Ruang kurator untuk merawat koleksi, merangkai pengalaman, dan memastikan setiap cerita sampai dengan hangat.</p></div><div class="login-art-footer">WEAVING STORIES INTO YOUR LIFE</div></aside><section class="login-form-area"><div class="login-form-wrap"><a class="logo" href="/"><img src="/assets/brand/evarti-logo.png" alt="Evarti" width="155" height="52"></a><span class="eyebrow">ATELIER BACKOFFICE</span><h2>Selamat Datang Kembali.</h2><p>Masuk ke ruang kurator untuk mengelola Evarti Store.</p><form id="login-form">${errorBox()}${field("Email pengelola", "email", "email", 'required autocomplete="username" maxlength="254"')}<label class="field">Kata sandi<div class="password-field"><input type="password" name="password" required autocomplete="current-password" maxlength="256"><button class="icon-button" type="button" id="show-password" aria-label="Tampilkan kata sandi">${icon("eye")}</button></div></label><button class="button full" type="submit">Masuk ke Backoffice ${icon("arrow")}</button></form><div class="notice">${icon("shield")} Akses khusus pengelola. Hubungi admin utama jika kamu memerlukan bantuan akun.</div><div class="login-bottom">Sesi berakhir setelah 30 menit tidak aktif.</div><a class="text-link" href="/">${icon("home")} Kembali ke Evarti Store</a></div></section></div>`;
  const form = $("#login-form");
  $("#show-password").onclick = () => {
    const p = form.elements.password;
    p.type = p.type === "password" ? "text" : "password";
    $("#show-password").setAttribute(
      "aria-label",
      p.type === "password" ? "Tampilkan kata sandi" : "Sembunyikan kata sandi",
    );
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    submitting(form, async () => {
      await api("/admin/login", {
        method: "POST",
        body: JSON.stringify(formData(form)),
      });
      location.href = "/admin";
    });
  };
}
function shell() {
  main.innerHTML = `<div class="admin-shell"><aside class="admin-sidebar" id="admin-sidebar"><div class="admin-brand"><a class="logo" href="/"><img src="/assets/brand/evarti-logo.png" alt="Evarti" width="137" height="46"></a><small>ATELIER BACKOFFICE PORTAL</small></div><span class="pill success"><span class="dot"></span> RUANG KURATOR EVARTI</span><nav aria-label="Modul pengelolaan">${Object.entries(
    modules,
  )
    .filter(([k]) => k !== "admins" || admin.role === "owner")
    .map(
      ([k, [t, i]]) => `<a href="#${k}" data-module="${k}">${icon(i)} ${t}</a>`,
    )
    .join(
      "",
    )}</nav><div class="admin-account"><span class="icon-tile">${icon("user")}</span><div><strong>${esc(admin.name)}</strong><small>${admin.role === "owner" ? "Admin Utama" : "Admin"}</small></div><button class="icon-button" id="password-button" aria-label="Ganti kata sandi">${icon("settings")}</button></div></aside><div><header class="admin-topbar"><button class="icon-button admin-mobile-toggle" aria-label="Buka menu admin" aria-expanded="false">${icon("menu")}</button><span class="topbar-info">${icon("shield")} Akses pengelola · Sesi pribadi</span><div class="actions"><span class="muted">Halo, ${esc(admin.name)}</span><a class="button outline" href="/" target="_blank">Lihat Toko</a><button class="button secondary" id="logout">${icon("logout")} Keluar</button></div></header><div class="admin-content" id="admin-content"></div></div></div>`;
  $("#logout").onclick = async () => {
    try {
      await api("/admin/logout", { method: "POST" });
      location.href = "/admin/login";
    } catch (e) {
      notify(e.message);
    }
  };
  $("#password-button").onclick = passwordModal;
  $(".admin-mobile-toggle").onclick = () => {
    const el = $("#admin-sidebar");
    el.classList.toggle("open");
    $(".admin-mobile-toggle").setAttribute(
      "aria-expanded",
      el.classList.contains("open"),
    );
  };
  window.addEventListener("hashchange", load);
  load();
}
async function load() {
  current = location.hash.slice(1) || "overview";
  if (!modules[current] || (current === "admins" && admin.role !== "owner"))
    current = "overview";
  filter = "all";
  search = "";
  selected = null;
  $("#admin-sidebar").classList.remove("open");
  $(".admin-mobile-toggle").setAttribute("aria-expanded", "false");
  $$("[data-module]").forEach((a) => {
    if (a.dataset.module === current) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  const content = $("#admin-content");
  content.innerHTML =
    '<div class="loading" role="status">Menyiapkan ruang kurator…</div>';
  try {
    if (current === "overview") return await overview();
    records = await api("/admin/data/" + current);
    if (current === "service_requests")
      return requests();
    if (current === "orders") return orders();
    if (current === "admin_audit_logs") return auditPage();
    if (current === "settings") return settings();
    if (current === "admins") return adminsPage();
    return catalog();
  } catch (e) {
    if (e.status === 401) {
      location.href = "/admin/login";
      return;
    }
    content.innerHTML = `<div class="notice">${esc(e.message)}</div>`;
  }
}
const content = (html) => ($("#admin-content").innerHTML = html);
async function overview() {
  const [orders, products, requests] = await Promise.all(
    [
      "orders",
      "products",
      "service_requests",
    ].map((t) => api("/admin/data/" + t)),
  );
  content(
    heading(
      "Ruang Kurator Evarti",
      "Selamat datang. Kelola koleksi, tinjau pengajuan baru, dan rawat setiap cerita dari satu tempat.",
    ) +
      `<div class="stat-grid">${[
        [
          requests.filter((r) => r.status === "pending").length,
          "Pengajuan Layanan Baru",
          "chat",
          "Menunggu konfirmasi manual",
        ],
        [
          orders.filter((o) => o.status === "paid").length,
          "Pesanan Lunas",
          "bag",
          "Pembayaran produk digital",
        ],
        [
          products.filter((p) => p.active).length,
          "Produk Digital Aktif",
          "folder",
          "Koleksi yang tampil di toko",
        ],
        [
          rupiah(
            orders
              .filter((o) => o.status === "paid")
              .reduce((n, o) => n + o.total, 0),
          ),
          "Penjualan Digital",
          "palette",
          "Total transaksi terverifikasi",
        ],
      ]
        .map(
          ([n, t, i, p]) =>
            `<article class="stat-card"><span class="eyebrow">${t}</span><strong>${n}</strong><p>${p}</p><span class="icon-tile">${icon(i)}</span></article>`,
        )
        .join(
          "",
        )}</div><div class="grid two"><article class="panel"><h2>Yang Perlu Ditinjau</h2><div class="summary-line"><span>Pengajuan layanan baru</span><strong>${requests.filter((r) => r.status === "pending").length}</strong></div><div class="summary-line"><span>Pesanan menunggu pembayaran</span><strong>${orders.filter((o) => o.status === "pending").length}</strong></div><a class="button" href="#service_requests">Tinjau Pengajuan ${icon("arrow")}</a></article><article class="panel"><h2>Koleksi Atelier</h2><div class="summary-line"><span>Produk digital aktif</span><strong>${products.filter((p) => p.active).length}</strong></div><div class="summary-line"><span>Produk sudah memiliki file</span><strong>${products.filter((p) => p.filePath).length}</strong></div><a class="button outline" href="#products">Kelola Koleksi ${icon("arrow")}</a></article></div><div class="admin-note">${icon("shield")} Perbarui data contoh, harga, kontak, dan file digital sebelum toko dioperasikan.</div>`,
  );
}
function requests() {
  content(
    heading(
      "Pengajuan Layanan Tambahan",
      "Tinjau kebutuhan pelanggan dan konfirmasi harga serta jadwal secara manual.",
      `<button class="button outline small" id="refresh">${icon("calendar")} Perbarui Data</button>`,
    ) +
      `<div class="stat-grid">${[
        ["pending", "Perlu Konfirmasi"],
        ["approved", "Disetujui"],
        ["active", "Sedang Berjalan"],
        ["completed", "Selesai"],
      ]
        .map(
          ([s, t]) =>
            `<article class="stat-card"><span class="eyebrow">${t}</span><strong>${records.filter((r) => r.status === s).length}</strong><p>Pengajuan layanan</p></article>`,
        )
        .join("")}</div>` +
      toolbar() +
      `<div class="service-admin-layout"><div class="service-list" id="request-list"></div><aside class="service-detail" id="request-detail"></aside></div>`,
  );
  $("#refresh").onclick = load;
  const draw = () => {
    const rows = filtered().sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
    $("#request-list").innerHTML =
      rows
        .map(
          (r) =>
            `<button class="service-request" data-request="${esc(r.id)}" aria-pressed="${selected === r.id}"><div class="service-request-top"><span>${esc(r.id)}</span>${badge(r.status)}</div><h3>${esc(r.name)}</h3><p>${esc(r.whatsapp)} · ${esc(r.email)}</p><div class="divider" style="margin:12px 0"></div><p><strong>${esc(r.serviceName)}</strong></p><p>${esc(r.notes)}</p><div class="request-meta">${icon("chat")} Konfirmasi manual oleh admin</div></button>`,
        )
        .join("") ||
      empty("Belum Ada Pengajuan", "Pengajuan baru akan tampil di sini.");
    $$("[data-request]").forEach(
      (b) =>
        (b.onclick = () => {
          selected = b.dataset.request;
          draw();
          showRequest(records.find((r) => r.id === selected));
        }),
    );
    if (!rows.some((r) => r.id === selected)) {
      $("#request-detail").innerHTML =
        '<div class="panel"><h2>Lembar Konfirmasi</h2><p style="font-size:12px">Pilih pengajuan untuk melihat detail dan melakukan konfirmasi.</p></div>';
    }
  };
  wireToolbar(draw);
  draw();
}
function showRequest(r) {
  $("#request-detail").innerHTML =
    `<div class="panel"><span class="eyebrow">LEMBAR KONFIRMASI LAYANAN</span><h2>${esc(r.name)}</h2>${badge(r.status)}<div class="admin-info"><strong>KONTAK & ALAMAT</strong><p>${esc(r.email)}<br>${esc(r.whatsapp)}<br>${esc(r.address || "Tidak memerlukan pengiriman")}</p></div><div class="summary-line"><span>Layanan</span><strong>${esc(r.serviceName)}</strong></div><div class="admin-info"><strong>CATATAN PELANGGAN</strong><p>${esc(r.notes || "Tidak ada catatan.")}</p></div><form id="request-form">${errorBox()}<label class="field">Status pengajuan<select name="status">${["pending", "approved", "active", "completed", "rejected", "cancelled"].map((status) => `<option value="${status}" ${r.status === status ? "selected" : ""}>${statuses[status]}</option>`).join("")}</select></label><div class="form-row">${field("Total tagihan final (Rp)", "total", "number", `min="0" max="100000000" value="${r.total ?? ""}"`)}${field("Ongkos kirim (Rp)", "shipping", "number", `min="0" max="100000000" value="${r.shipping || 0}"`)}</div><label class="field">Catatan admin<textarea name="adminNotes" maxlength="2000">${esc(r.adminNotes || "")}</textarea></label><label class="field">Instruksi pembayaran & ketentuan<textarea name="paymentInstructions" maxlength="2000" placeholder="Informasi pembayaran dan ketentuan layanan…">${esc(r.paymentInstructions || "")}</textarea><small>Rincian biaya dan jadwal layanan dikonfirmasi sebelum pembayaran.</small></label><button class="button full" type="submit">${icon("mail")} Simpan & Kirim Pembaruan Email</button></form>${r.emailStatus ? `<div class="admin-note">Email terakhir: ${esc(r.emailStatus === "preview" ? "Outbox lokal (SMTP belum aktif)" : r.emailStatus)}</div>` : ""}</div>`;
  const form = $("#request-form");
  form.onsubmit = (e) => {
    e.preventDefault();
    submitting(form, async () => {
      const b = formData(form);
      ["total", "shipping"].forEach((k) => {
        if (b[k] === "") delete b[k];
        else if (k in b) b[k] = Number(b[k]);
      });
      await api("/admin/requests/" + current + "/" + r.id, {
        method: "PATCH",
        body: JSON.stringify(b),
      });
      notify(
        "Pengajuan diperbarui. Status pengiriman email tersedia di detail.",
      );
      const id = r.id;
      records = await api("/admin/data/" + current);
      requests();
      selected = id;
      const btn = $(`[data-request="${id}"]`);
      if (btn) btn.click();
    });
  };
}
function orders() {
  content(
    heading(
      "Pesanan Produk Digital",
      "Pembayaran diverifikasi melalui notifikasi Midtrans. Unduhan hanya dikirim ke email pembeli.",
    ) +
      toolbar(false) +
      '<div id="orders-table"></div>',
  );
  const draw = () => {
    const rows = filtered().sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
    $("#orders-table").innerHTML = rows.length
      ? `<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Pesanan / Pembeli</th><th>Koleksi</th><th>Nominal</th><th>Status</th><th>Email / Aksi</th></tr></thead><tbody>${rows.map((r) => `<tr><td><strong>${esc(r.id)}</strong><small>${esc(r.name)}<br>${esc(r.email)}</small></td><td>${r.items.map((i) => esc(i.name)).join("<br>")}</td><td>${rupiah(r.total)}</td><td>${badge(r.status)}</td><td><small>${esc(r.emailStatus || "pending")}</small>${r.status === "paid" ? `<button class="button outline small" data-resend="${esc(r.id)}">Kirim Ulang</button>` : ""}</td></tr>`).join("")}</tbody></table></div>`
      : empty(
          "Belum Ada Pesanan",
          "Pesanan baru akan tampil setelah pelanggan memulai pembayaran.",
        );
    $$("[data-resend]").forEach(
      (b) =>
        (b.onclick = async () => {
          b.disabled = true;
          try {
            await api("/admin/orders/" + b.dataset.resend + "/resend", {
              method: "POST",
            });
            notify("Permintaan pengiriman ulang diproses.");
            await load();
          } catch (e) {
            notify(e.message);
          } finally {
            b.disabled = false;
          }
        }),
    );
  };
  wireToolbar(draw);
  draw();
}
const definitions = {
  products: [
    ["name", "Nama produk"],
    [
      "category",
      "Kategori",
      "select",
      [
        "Preset Lightroom",
        "iPhone Preset PDF",
        "iPhone Setting PDF",
        "Digicam Setting",
      ],
    ],
    ["presetType", "Jenis preset (opsional)", "select", ["", ...presetTypes]],
    ["price", "Harga (Rp)", "number"],
    ["compareAtPrice", "Harga normal sebelum promo (opsional)", "number"],
    ["image", "Path gambar pratinjau"],
    ["gallery", "Path galeri foto (satu per baris)", "lines"],
    ["description", "Deskripsi", "textarea"],
    ["format", "Isi paket / format"],
    ["contents", "Daftar isi paket (satu per baris)", "lines"],
    ["compatibility", "Kompatibilitas"],
    ["featured", "Tampilkan di beranda", "checkbox"],
    ["active", "Produk aktif", "checkbox"],
  ],
  booth_events: [
    ["name", "Nama event"],
    ["start", "Tanggal mulai", "date"],
    ["end", "Tanggal selesai", "date"],
    ["time", "Jam operasional"],
    ["location", "Nama lokasi"],
    ["address", "Alamat / area booth"],
    ["city", "Area layanan", "select", ["Yogyakarta"]],
    ["description", "Deskripsi", "textarea"],
    ["image", "Path gambar event"],
  ],
  services: [
    ["name", "Nama layanan"],
    ["price", "Harga mulai (Rp)", "number"],
    ["unit", "Satuan harga (mis. /hari)"],
    ["description", "Deskripsi", "textarea"],
    [
      "icon",
      "Ikon",
      "select",
      ["camera", "print", "aperture", "folder", "shield"],
    ],
    ["image", "Path gambar (opsional)"],
  ],
  faqs: [
    [
      "category",
      "Kategori",
      "select",
      ["Produk Digital", "Layanan"],
    ],
    ["question", "Pertanyaan"],
    ["answer", "Jawaban", "textarea"],
  ],
  settings: [
    ["name", "Nama toko"],
    ["tagline", "Tagline"],
    ["whatsapp", "Nomor WhatsApp (kode negara, tanpa +)"],
    ["email", "Email kontak", "email"],
    ["instagram", "URL Instagram", "url"],
  ],
};
function editorFields(def, record = {}) {
  return def
    .map(([name, label, type = "text", opts]) => {
      const value = record[name] ?? (type === "checkbox" ? false : "");
      if (type === "checkbox")
        return `<label class="check-label"><input name="${name}" type="checkbox" ${value ? "checked" : ""}>${label}</label>`;
      if (type === "textarea")
        return `<label class="field">${label}<textarea name="${name}" required maxlength="1000">${esc(value)}</textarea></label>`;
      if (type === "lines")
        return `<label class="field">${label}<textarea name="${name}" rows="3">${esc(Array.isArray(value) ? value.join("\n") : value)}</textarea></label>`;
      if (type === "select")
        return `<label class="field">${label}<select name="${name}">${opts.map((o) => `<option value="${esc(o)}" ${value === o ? "selected" : ""}>${esc(o || "—")}</option>`).join("")}</select></label>`;
      return field(
        label,
        name,
        type,
        `${["image", "whatsapp", "instagram", "email", "compareAtPrice"].includes(name) ? "" : "required"} ${type === "number" ? 'min="0" max="100000000"' : ""} value="${esc(Array.isArray(value) ? value.join(", ") : value)}" ${name === "image" ? 'placeholder="/assets/img/…"' : ""}`,
      );
    })
    .join("");
}
function collectEditor(form, def) {
  const b = formData(form);
  for (const [name, , type] of def) {
    if (type === "checkbox") b[name] = form.elements[name].checked;
    if (type === "number") b[name] = name === "compareAtPrice" && !b[name] ? null : Number(b[name]);
    if (type === "lines") b[name] = b[name].split("\n").map((line) => line.trim()).filter(Boolean);
    if (name === "presetType" && (!b[name] || b.category !== "Preset Lightroom")) b[name] = null;
    if (name === "image" && !b[name]) delete b[name];
  }
  return b;
}
function catalog() {
  content(
    heading(
      modules[current][0],
      current === "booth_events" ? "Kelola jadwal Evarti Goes To khusus area Yogyakarta." : "Perbarui informasi koleksi dan konten yang tampil di toko.",
      `<button class="button" id="add-record">${icon("spark")} Tambah ${current === "faqs" ? "FAQ" : "Baru"}</button>`,
    ) +
      toolbar(false) +
      '<div id="catalog-table"></div>',
  );
  $("#add-record").onclick = () => editRecord();
  const draw = () => {
    const rows = filtered();
    $("#catalog-table").innerHTML = rows.length
      ? `<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Nama / Konten</th><th>Kategori / Lokasi</th><th>Harga / Detail</th><th>Aksi</th></tr></thead><tbody>${rows.map((r) => `<tr><td><div class="table-product">${r.image ? `<img src="${esc(r.image)}" alt="" width="48" height="48">` : ""}<div><strong>${esc(r.name || r.question)}</strong><small>${esc(r.id)}</small></div></div></td><td>${esc(r.category || r.city || "Atelier")}</td><td>${r.price !== undefined ? rupiah(r.price) : r.start ? date(r.start) : esc((r.answer || r.description || "").slice(0, 80))}${current === "products" ? `<small>${r.filePath ? "File digital tersedia" : "Belum ada file digital"} · ${r.active ? "Aktif" : "Nonaktif"}</small>` : ""}</td><td><div class="actions"><button class="icon-button" data-edit="${esc(r.id)}" aria-label="Edit ${esc(r.name || r.question)}">${icon("edit")}</button>${current === "products" ? `<button class="icon-button" data-upload="${esc(r.id)}" aria-label="Unggah file produk ${esc(r.name)}">${icon("folder")}</button>` : ""}<button class="icon-button" data-delete="${esc(r.id)}" aria-label="${current === "products" ? "Nonaktifkan" : "Hapus"} ${esc(r.name || r.question)}">${icon("trash")}</button></div></td></tr>`).join("")}</tbody></table></div>`
      : empty("Belum Ada Data");
    $$("[data-edit]").forEach(
      (b) =>
        (b.onclick = () =>
          editRecord(records.find((r) => r.id === b.dataset.edit))),
    );
    $$("[data-delete]").forEach(
      (b) => (b.onclick = () => deleteRecord(b.dataset.delete)),
    );
    $$("[data-upload]").forEach(
      (b) => (b.onclick = () => uploadFile(b.dataset.upload)),
    );
  };
  wireToolbar(draw);
  draw();
}
function editRecord(record) {
  const def = definitions[current],
    table = current;
  const dialog = modal(
    (record ? "Edit " : "Tambah ") + modules[table][0],
    `<form class="admin-form" id="editor-form">${errorBox()}${editorFields(def, record)}${def.some((d) => d[0] === "image") ? `<div class="notice">${icon("folder")} Pilih gambar dari referensi yang tersedia atau unggah gambar baru.</div><label class="field">Unggah foto pratinjau<input type="file" name="previewUpload" accept="image/jpeg,image/png,image/webp"><small>JPG, PNG atau WebP, maksimal 5 MB.</small></label>` : ""}<button class="button full" type="submit">Simpan Perubahan ${icon("check")}</button></form>`,
  );
  dialog.classList.add("admin-dialog-wide");
  const form = $("#editor-form", dialog);
  form.onsubmit = (e) => {
    e.preventDefault();
    submitting(form, async () => {
      const b = collectEditor(form, def);
      delete b.previewUpload;
      const file = form.elements.previewUpload?.files[0];
      if (file) {
        const fd = new FormData();
        fd.set("image", file);
        const uploaded = await api("/admin/images", {
          method: "POST",
          body: fd,
        });
        b.image = uploaded.path;
      }
      const id = record?.id || newId();
      await api("/admin/data/" + table + "/" + id, {
        method: "PUT",
        body: JSON.stringify(b),
      });
      dialog.close();
      notify("Perubahan disimpan.");
      await load();
    });
  };
}
function deleteRecord(id) {
  const table = current;
  const dialog = modal(
    table === "products" ? "Nonaktifkan Produk?" : "Hapus Data?",
    `<p>${table === "products" ? "Produk akan disembunyikan dari katalog. Riwayat pesanan tetap tersimpan." : "Data akan dihapus dari katalog publik."}</p><div class="actions"><button class="button" id="confirm-delete">${table === "products" ? "Nonaktifkan" : "Hapus"}</button><button class="button outline" id="cancel-delete">Batal</button></div><div class="form-error" id="delete-error" role="alert" hidden></div>`,
  );
  $("#cancel-delete", dialog).onclick = () => dialog.close();
  $("#confirm-delete", dialog).onclick = async (e) => {
    e.target.disabled = true;
    try {
      await api("/admin/data/" + table + "/" + id, { method: "DELETE" });
      dialog.close();
      notify("Data diperbarui.");
      await load();
    } catch (error) {
      $("#delete-error").hidden = false;
      $("#delete-error").textContent = error.message;
      e.target.disabled = false;
    }
  };
}
function uploadFile(id) {
  const dialog = modal(
    "Unggah File Produk Digital",
    `<form id="upload-form">${errorBox()}<label class="field">File produk<input type="file" name="file" accept=".pdf,.zip,.dng,.xmp" required><small>PDF, ZIP, DNG atau XMP. Maksimal 25 MB. File disimpan privat dan hanya dapat diunduh melalui token email pesanan lunas.</small></label><button class="button full" type="submit">${icon("folder")} Unggah File</button></form>`,
  );
  const form = $("#upload-form");
  form.onsubmit = (e) => {
    e.preventDefault();
    submitting(form, async () => {
      await api("/admin/products/" + id + "/file", {
        method: "POST",
        body: new FormData(form),
      });
      dialog.close();
      notify("File produk disimpan privat.");
      await load();
    });
  };
}
function settings() {
  const def = definitions.settings;
  content(
    heading(
      "Pengaturan Toko",
      "Perbarui kontak resmi yang akan tampil di halaman bantuan dan footer.",
    ) +
      `<form class="panel admin-form" id="settings-form">${errorBox()}${editorFields(def, records[0])}<button class="button" type="submit">Simpan Pengaturan ${icon("check")}</button></form>`,
  );
  const form = $("#settings-form");
  form.onsubmit = (e) => {
    e.preventDefault();
    submitting(form, async () => {
      await api("/admin/data/settings/site", {
        method: "PUT",
        body: JSON.stringify(collectEditor(form, def)),
      });
      notify("Pengaturan toko disimpan.");
    });
  };
}
function auditPage() {
  content(
    heading(
      "Catatan Aktivitas Pengelola",
      "Login dan perubahan data dicatat oleh server.",
    ) +
      toolbar(false) +
      '<div id="audit-table"></div>',
  );
  const draw = () => {
    $("#audit-table").innerHTML = filtered().length
      ? `<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Waktu</th><th>Aktivitas</th><th>Admin</th><th>Detail</th></tr></thead><tbody>${filtered()
          .reverse()
          .map(
            (r) =>
              `<tr><td>${esc(new Date(r.createdAt).toLocaleString("id-ID"))}</td><td>${esc(r.action)}</td><td>${esc(r.adminId)}</td><td>${esc(r.detail)}</td></tr>`,
          )
          .join("")}</tbody></table></div>`
      : empty("Belum Ada Aktivitas");
  };
  wireToolbar(draw);
  draw();
}
function adminsPage() {
  content(
    heading(
      "Akun Pengelola",
      "Pendaftaran publik tidak tersedia. Hanya admin utama yang dapat menambahkan pengelola.",
      `<button class="button" id="add-admin">${icon("user")} Tambah Pengelola</button>`,
    ) +
      `<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Nama</th><th>Email</th><th>Peran</th><th>Status</th></tr></thead><tbody>${records.map((a) => `<tr><td>${esc(a.name)}</td><td>${esc(a.email)}</td><td>${a.role === "owner" ? "Admin Utama" : "Admin"}</td><td>${a.active ? "Aktif" : "Nonaktif"}</td></tr>`).join("")}</tbody></table></div><div class="admin-note">Untuk mengatur ulang kata sandi admin, jalankan skrip <code>npm run admin:create</code> di server dengan email yang sama. Pengelola dapat mengubah kata sandi sendiri melalui tombol pengaturan akun.</div>`,
  );
  $("#add-admin").onclick = () => {
    const d = modal(
      "Tambah Pengelola",
      `<form id="new-admin-form">${errorBox()}${field("Nama", "name", "text", 'required maxlength="100"')}${field("Email", "email", "email", 'required autocomplete="off"')}${field("Kata sandi awal (minimal 12 karakter)", "password", "password", 'required minlength="12" maxlength="256" autocomplete="new-password"')}<label class="field">Peran<select name="role"><option value="admin">Admin</option><option value="owner">Admin Utama</option></select></label><button class="button full" type="submit">Tambah Pengelola</button></form>`,
    );
    const f = $("#new-admin-form");
    f.onsubmit = (e) => {
      e.preventDefault();
      submitting(f, async () => {
        await api("/admin/admins", {
          method: "POST",
          body: JSON.stringify(formData(f)),
        });
        d.close();
        notify("Pengelola berhasil ditambahkan.");
        await load();
      });
    };
  };
}
function passwordModal() {
  const d = modal(
    "Ganti Kata Sandi",
    `<form id="password-form">${errorBox()}${field("Kata sandi saat ini", "currentPassword", "password", 'required autocomplete="current-password"')}${field("Kata sandi baru (minimal 12 karakter)", "newPassword", "password", 'required minlength="12" maxlength="256" autocomplete="new-password"')}<div class="notice">${icon("shield")} Setelah kata sandi berubah, semua sesi lama tidak berlaku dan kamu perlu masuk kembali.</div><button class="button full" type="submit">Simpan Kata Sandi Baru</button></form>`,
  );
  const f = $("#password-form");
  f.onsubmit = (e) => {
    e.preventDefault();
    submitting(f, async () => {
      await api("/admin/password", {
        method: "POST",
        body: JSON.stringify(formData(f)),
      });
      d.close();
      location.href = "/admin/login";
    });
  };
}
try {
  if (document.body.dataset.page === "admin-login") await login();
  else {
    const r = await api("/admin/session");
    admin = r.admin;
    shell();
  }
} catch (e) {
  if (e.status === 401) location.replace("/admin/login");
  else
    main.innerHTML = `<div class="panel"><h1>Backoffice Belum Tersedia</h1><p>${esc(e.message)}</p><a class="button" href="/admin/login">Coba Masuk Kembali</a></div>`;
}
