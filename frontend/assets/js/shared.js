export const $ = (s, root = document) => root.querySelector(s);
export const $$ = (s, root = document) => [...root.querySelectorAll(s)];
export const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export const isLightroomPreset = (product) => product?.category === "Preset Lightroom";
export const presetTypes = ["Single Preset", "Preset Pack", "Special Bundle"];
export const rupiah = (n) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);
export const date = (s) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(s + "T12:00:00"));
export const localToday = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
const paths = {
  arrow: "M5 12h14m-6-6 6 6-6 6",
  creditCard: "M3 5h18v14H3V5Zm0 5h18M7 15h3",
  book: "M12 6a11 11 0 0 0-9-2v15a11 11 0 0 1 9 2 11 11 0 0 1 9-2V4a11 11 0 0 0-9 2Zm0 0v15",
  camera:
    "M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  bag: "M6 7h12l2 14H4L6 7Zm3 0V5a3 3 0 0 1 6 0v2",
  search: "m21 21-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z",
  menu: "M4 6h16M4 12h16M4 18h16",
  close: "m6 6 12 12M6 18 18 6",
  home: "m3 10 9-7 9 7v10H3V10Zm6 10v-7h6v7",
  palette:
    "M12 3a9 9 0 1 0 0 18h2a2 2 0 0 0 1-4c-2-1 0-3 2-3h2c4-6-2-11-7-11ZM7 8h.01M12 6h.01M6 13h.01M16 8h.01",
  calendar: "M5 5h14v16H5V5Zm3-3v6m8-6v6M5 11h14",
  chat: "M21 11a9 9 0 0 1-9 9H4l-3 2 2-7a9 9 0 1 1 18-4ZM7 9h10M7 13h7",
  instagram: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm8.5 9a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM17.5 6.5h.01",
  whatsapp: "M12 3a9 9 0 1 1-4.4 16.85L3 21l1.2-4.5A9 9 0 0 1 12 3Zm-3 5-1 1c-.5 2.5 4 7 6.5 6.5l1-1-2-1-1 1a9 9 0 0 1-3-3l1-1L9 8Z",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
  check: "m5 12 4 4L19 6",
  shield: "m12 2 9 4v6c0 6-9 10-9 10S3 18 3 12V6l9-4Zm-4 10 3 3 5-6",
  truck:
    "M1 5h14v12H1V5Zm14 5h4l4 4v3h-8M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm13 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  pin: "M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  star: "m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1 3-6Z",
  aperture:
    "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM14 3l-5 9m11-6H10m12 7-5-9m1 16 5-9M3 17h10m-3 5 5-9M3 8l5 9",
  print: "M6 8V2h12v6M6 17H2V8h20v9h-4M6 13h12v9H6v-9Z",
  folder: "M2 5h7l2 3h11v13H2V5Z",
  mail: "M2 4h20v16H2V4Zm0 1 10 8L22 5",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 6v6l4 2",
  user: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 22v-3a8 8 0 0 1 16 0v3",
  logout: "M9 3H3v18h6m5-14 5 5-5 5m-6-5h12",
  settings:
    "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2",
  edit: "m16 3 5 5-12 12H4v-5L16 3Zm-3 3 5 5",
  trash: "M3 6h18M9 6V3h6v3M5 6l1 16h12l1-16M10 10v8m4-8v8",
  chevron: "m8 5 7 7-7 7",
  spark: "m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
};
export const icon = (name, cls = "") =>
  `<svg class="icon ${cls}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name] || paths.spark}"/></svg>`;
export async function api(url, options = {}) {
  const headers = { ...options.headers };
  if (options.body && !(options.body instanceof FormData))
    headers["Content-Type"] = "application/json";
  const response = await fetch("/api" + url, {
    credentials: "same-origin",
    ...options,
    headers,
  });
  const data = await response.json();
  if (!response.ok)
    throw Object.assign(Error(data.error || "Permintaan gagal."), {
      status: response.status,
    });
  return data;
}
export function notify(message) {
  let el = $("#toast");
  el.textContent = message;
  el.hidden = false;
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => (el.hidden = true), 4200);
}
export function cart() {
  try {
    const data = JSON.parse(localStorage.getItem("evarti-cart") || "[]");
    return Array.isArray(data)
      ? data.filter((x) => typeof x === "string").slice(0, 20)
      : [];
  } catch {
    return [];
  }
}
export function setCart(items) {
  localStorage.setItem("evarti-cart", JSON.stringify([...new Set(items)]));
  $$("[data-cart-count]").forEach((x) => {
    x.textContent = cart().length;
    x.hidden = !cart().length;
  });
}
export function addToCart(id) {
  setCart([...cart(), id]);
  notify("Produk ditambahkan ke keranjang.");
}
export const field = (label, name, type = "text", extra = "") =>
  `<label class="field">${label}<input name="${name}" type="${type}" ${extra}></label>`;
export function formError(form, message) {
  let el = $(".form-error", form);
  el.textContent = message;
  el.hidden = false;
  el.focus();
}
export async function submitting(form, fn) {
  const btn = $("[type=submit]", form);
  const text = btn.innerHTML;
  btn.disabled = true;
  btn.textContent = "Memproses…";
  const err = $(".form-error", form);
  if (err) err.hidden = true;
  try {
    await fn();
  } catch (e) {
    formError(form, e.message);
  } finally {
    btn.disabled = false;
    btn.innerHTML = text;
  }
}
export const formData = (form) => Object.fromEntries(new FormData(form));
export function modal(title, body) {
  const dialog = $("#dialog");
  dialog.innerHTML = `<div class="dialog-head"><h2 id="dialog-title">${esc(title)}</h2><button class="icon-button" aria-label="Tutup dialog" data-close>${icon("close")}</button></div>${body}`;
  dialog.setAttribute("aria-labelledby", "dialog-title");
  dialog.showModal();
  $("[data-close]", dialog).onclick = () => dialog.close();
  dialog.onclick = (e) => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        dialog.close();
    }
  };
  return dialog;
}
export function empty(
  title,
  description = "Coba kata kunci atau filter lain.",
) {
  return `<div class="empty"><span class="icon-tile">${icon("search")}</span><h3>${esc(title)}</h3><p>${esc(description)}</p></div>`;
}

// randomUUID is unavailable on plain HTTP LAN origins; getRandomValues remains available.
export function newId() {
  if (globalThis.crypto.randomUUID) return globalThis.crypto.randomUUID();
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (value) =>
    value.toString(16).padStart(2, "0"),
  ).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
