export const presetTypes = ["Single Preset", "Preset Pack", "Special Bundle"];

const listings = [
  ["Single Preset", "Olive Base", "MkJ2Pvv", 19000, 30000, 2],
  ["Single Preset", "Olive Gone", "MonvKqw", 19000, 30000, 1],
  ["Single Preset", "Olive Soft", "QkAqLNM", 19900, 30000, 1],
  ["Single Preset", "Olive Curiously", "9aq5LyG", 19000, 30000, 2],
  ["Single Preset", "Olive Lemon", "vov90yg", 19000, 50000, 1],
  ["Single Preset", "Rossery 1", "gDYwqN5", 21000, 30000, 1],
  ["Single Preset", "Rossery 4", "9bxLo5G", 21000, 30000, 1],
  ["Single Preset", "Rossery 6", "KVzor21", 21000, 30000, 1],
  ["Single Preset", "Rossery 7", "amoONo3", 21000, 30000, 1],
  ["Single Preset", "Fiora Base", "xXv2e5B", 21000, 30000, 1],
  ["Single Preset", "Fiora Bright", "7nKoGBe", 19000, 30000, 1],
  ["Single Preset", "Analog 1", "k7OyVVB", 21000, 30000, 1],
  ["Single Preset", "Analog 2", "d0z47Rp", 21000, 30000, 1],
  ["Single Preset", "Green Tea", "xgwxl3p", 11900, 30000, 1],
  ["Single Preset", "Brewed Tea", "5p6QExZ", 9900, 30000, 1],
  ["Single Preset", "Aruna Base", "x67nZx0", 19000, 30000, 4],
  ["Single Preset", "Flash PoP Base", "zlaqlly", 21000, 30000, 1],
  ["Single Preset", "Flash PoP Lift", "Yal2aAJ", 21000, 30000, 1],
  ["Single Preset", "LowXBase", "ZkjmJGY", 24000, 50000, 1],
  ["Single Preset", "LowXObject", "97vKxRk", 24000, 50000, 2],
  ["Single Preset", "Evarti X Fortnight", "RKLjvJJ", 12900, 50000, 5],
  ["Single Preset", "Evarti X Like That", "VXAL4Gv", 12900, 50000, 5],
  ["Preset Pack", "Kodak Series", "291pl072wx1l", 79000, 150000, 5],
  ["Preset Pack", "Olive Preset", "dD7AYK5", 69000, 250000, 5],
  ["Preset Pack", "Aruna Preset", "WEy3zVL", 59000, 200000, 5],
  ["Preset Pack", "Analog Preset", "JAx2V2W", 89000, 350000, 5],
  ["Preset Pack", "Flash Pop Preset", "2j09Yq0", 89000, 250000, 5],
  ["Preset Pack", "Rossery Preset", "V7ZmYpQ", 89000, 350000, 5],
  ["Preset Pack", "Fiora Preset", "2ewzVDz", 69000, 250000, 5],
  ["Preset Pack", "LowXSeries", "A3WpmwO", 89000, 350000, 4],
  ["Preset Pack", "Voyager Preset", "yR4aovY", 69000, 250000, 5],
  ["Preset Pack", "Tea Series Preset", "M8mZryz", 69000, 250000, 5],
  ["Preset Pack", "Horizon Preset", "rN8Jw6g", 89000, 300000, 5],
  ["Preset Pack", "Veil Preset", "1AnG00R", 39000, 250000, 5],
  ["Preset Pack", "Odyssey Preset", "NMkn983", 79000, 200000, 5],
  ["Preset Pack", "Metro Preset", "qzNDBJK", 69000, 150000, 5],
  ["Special Bundle", "Paket bundling Olive X Aruna", "QMBkbgQ", 119000, 450000, 1],
  ["Special Bundle", "Paket Bundling Fiora X Rossery", "oyrxZrW", 149000, 600000, 1],
  ["Special Bundle", "Analog X Flash PoP", "ArN9G3o", 159000, 600000, 1],
];

const details = {
  "291pl072wx1l": { description: "Seri preset dengan contoh hasil pada potret dan interior bernuansa hijau lembut." },
  MkJ2Pvv: { description: "Preset satuan dari seri Olive, yang berfokus pada nuansa hangat untuk foto sehari-hari." },
  "9aq5LyG": { description: "Nuansa hangat dengan warna yang lebih hidup untuk foto kafe dan momen santai." },
  dD7AYK5: {
    description: "Palet hangat dan cerah dengan sentuhan lembut, terinspirasi suasana kafe.",
    contents: ["Olive Base", "Olive Lemon", "Olive Soft", "Olive Gone", "Olive Curiously"],
    reviewSummary: "Salah satu ulasan menyukai hasilnya yang cerah tanpa warna terasa berlebihan.",
  },
  JAx2V2W: {
    description: "Seri Analog menampilkan nuansa digicam pada potret dan foto malam di dalam ruangan.",
    contents: Array.from({ length: 7 }, (_, i) => `Analog ${i + 1}`),
    reviewSummary: "Salah satu ulasan menyebut hasil editnya mirip dengan tampilan digicam yang dicari.",
  },
  WEy3zVL: {
    description: "Seri Aruna menampilkan contoh hasil pada foto pantai, suasana kafe, dan detail makanan.",
    format: "5 preset Lightroom",
  },
  "2j09Yq0": {
    description: "Dirancang untuk foto malam dengan flash. Memberi sedikit grain dan menonjolkan detail sambil mempertahankan warna alami.",
    contents: ["Flash Pop Base", "Flash Pop Punch", "Flash Pop Vibrance", "Flash Pop Warm", "Flash Pop Lift"],
  },
  "1AnG00R": {
    description: "Paket untuk potret bergaya editorial dan suasana kota, dengan variasi kontras, grain, hitam putih, dan warna hangat.",
    contents: ["Base", "Grain", "BW", "Green", "Warm"],
  },
  V7ZmYpQ: {
    description: "Pratinjau seri Rossery menampilkan hasil preset pada potret luar ruangan dan latar penuh warna.",
    contents: Array.from({ length: 7 }, (_, i) => `Rossery ${i + 1}`),
  },
  "2ewzVDz": {
    description: "Pratinjau seri Fiora menampilkan potret dalam cahaya alami dan suasana pasar bunga.",
    format: "5 preset Lightroom",
  },
  A3WpmwO: {
    description: "Seri LowX menampilkan contoh perbandingan sebelum dan sesudah pada potret.",
  },
  yR4aovY: {
    description: "Seri untuk eksplorasi warna pada potret di area terbuka, dengan contoh foto pantai.",
    contents: ["Base", "Dark", "Leak", "Low Contrast", "Retro"],
  },
  M8mZryz: {
    description: "Pratinjau Tea Series memperlihatkan potret sehari-hari dengan pencahayaan alami.",
    format: "5 preset Lightroom",
  },
  rN8Jw6g: {
    description: "Pratinjau Horizon menampilkan hasil pada potret, makanan, dan suasana kafe.",
    format: "7 preset Lightroom",
  },
  NMkn983: { description: "Pratinjau Odyssey menampilkan contoh hasil pada foto lanskap dan perjalanan." },
  qzNDBJK: { description: "Pratinjau Metro menampilkan contoh hasil pada suasana kafe dan interior dengan cahaya redup." },
  QMBkbgQ: {
    description: "Bundel yang menggabungkan seri Olive dan Aruna dalam satu pembelian.",
    contents: ["Olive Preset", "Aruna Preset"],
    reviewSummary: "Salah satu ulasan menyukai kombinasi Olive dan Aruna dalam satu bundel.",
  },
  oyrxZrW: {
    description: "Bundel yang menggabungkan seri Fiora dan Rossery dalam satu pembelian.",
    contents: ["Fiora Preset", "Rossery Preset"],
    reviewSummary: "Salah satu ulasan menyebut hasil bundel ini cocok untuk berbagai fotonya.",
  },
  ArN9G3o: {
    description: "Bundel yang menggabungkan seri Analog dan Flash PoP dalam satu pembelian.",
    contents: ["Analog Preset", "Flash Pop Preset"],
  },
};

const featured = new Set(["MkJ2Pvv", "dD7AYK5", "QMBkbgQ"]);
const createdAt = "2026-11-18T00:00:00.000Z";

export const lynkPresets = listings.map(([presetType, name, sourceId, price, compareAtPrice, photoCount]) => {
  const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const gallery = Array.from({ length: photoCount }, (_, index) =>
    `/assets/img/presets/${sourceId}-${index + 1}.webp`,
  );
  const single = presetType === "Single Preset";
  return {
    id,
    slug: id,
    name,
    category: "Preset Lightroom",
    presetType,
    price,
    compareAtPrice,
    image: gallery[0],
    gallery: gallery.slice(1),
    description: single ? "Preset Lightroom satuan dari katalog Evarti." : `${name} adalah koleksi preset Lightroom Evarti.`,
    format: single ? "1 preset Lightroom" : "Paket preset Lightroom",
    compatibility: "Adobe Lightroom",
    sourceUrl: `https://lynk.id/evartipreset/${sourceId}`,
    featured: featured.has(sourceId),
    active: true,
    createdAt,
    ...details[sourceId],
  };
});
