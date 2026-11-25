import { lynkPresets } from "./preset-catalog.js";

const product = (
  id,
  name,
  category,
  price,
  image,
  description,
  format,
  compatibility,
) => ({
  id,
  name,
  slug: id,
  category,
  price,
  image,
  description,
  format,
  compatibility,
  featured: true,
  active: true,
  createdAt: new Date().toISOString(),
});
const demoProducts = [
    product(
      "warm-nostalgia",
      "Warm Nostalgia 90s Film Pack",
      "Preset Lightroom",
      79000,
      "/assets/img/product-0.webp",
      "Emulasi tone film analog 35mm dengan grain natural, kehangatan golden hour, dan highlight lembut khas era 90-an.",
      "12 preset .DNG & .XMP + panduan instalasi PDF",
      "Lightroom Mobile (iOS/Android) dan Lightroom Classic 10+",
    ),
    product(
      "iphone-color-guide",
      "The Ultimate iPhone Color Grading Guide",
      "iPhone Preset PDF",
      59000,
      "/assets/img/product-1.webp",
      "Rahasia memaksimalkan warna foto iPhone. Formula slider aplikasi Photos bawaan untuk tone sinematik harian.",
      "PDF panduan 48 halaman + 20 formula warna",
      "Aplikasi Photos bawaan iPhone iOS 16+",
    ),
    product(
      "digicam-recipe",
      "Digicam Film Simulation Recipe Handbook",
      "Digicam Setting",
      65000,
      "/assets/img/product-2.webp",
      "Ubah hasil jepretan kamera digital saku menjadi karakter film klasik lewat pengaturan white balance dan exposure.",
      "PDF panduan + 25 resep warna",
      "Canon, Sony, Ricoh & Nikon; opsi pengaturan mengikuti model",
    ),
    product(
      "tokyo-monologue",
      "Cinematic Tokyo Monologue Pack",
      "Preset Lightroom",
      45000,
      "/assets/img/product-3.webp",
      "Gradasi warna moody, pantulan neon, dan kontras lembut untuk kisah jalanan setelah matahari terbenam.",
      "8 preset .DNG & .XMP + panduan instalasi",
      "Lightroom Mobile dan Lightroom Classic 10+",
    ),
    product(
      "iphone-setting",
      "Editorial Portrait & iPhone Setting",
      "iPhone Setting PDF",
      35000,
      "/assets/img/product-4.webp",
      "Pelajari pencahayaan, pengaturan kamera, dan skin tone yang natural untuk potret sehari-hari.",
      "PDF pengaturan kamera + 10 formula potret",
      "iPhone iOS 16+; fitur tertentu bergantung pada model",
    ),
    product(
      "everyday-warm",
      "Everyday Warm Essentials",
      "Preset Lightroom",
      15000,
      "/assets/img/product-5.webp",
      "Mulai meracik warna dengan koleksi tone hangat pilihan untuk cerita kecil setiap hari.",
      "3 preset .DNG & .XMP + panduan",
      "Lightroom Mobile dan Desktop",
    ),
];
export const legacyPresetProducts = demoProducts.filter((p) => p.category === "Preset Lightroom");

export const seed = {
  products: [
    ...lynkPresets,
    ...demoProducts.filter((p) => p.category !== "Preset Lightroom"),
  ],
  booth_events: [
    {
      id: "visual-week",
      name: "Pekan Visual & Swap Meet Lensa Vintage",
      start: "2026-10-12",
      end: "2026-10-13",
      time: "09.00–18.00 WIB",
      location: "Taman Budaya, Yogyakarta",
      address: "Area komunitas",
      city: "Yogyakarta",
      description:
        "Kenangan dari pertemuan para pencinta fotografi dan cerita visual.",
      image: "/assets/img/event-1.webp",
    },
  ],
  services: [
    {
      id: "properti",
      name: "Properti Foto Vintage",
      price: 15000,
      unit: "/hari",
      icon: "camera",
      description:
        "Lengkapi ceritamu dengan tripod, strap, properti, dan aksesori kamera pilihan.",
      image: "/assets/img/service-2.webp",
    },
    {
      id: "printing",
      name: "Cetak Foto Mini Instan",
      price: 5000,
      unit: "/lembar",
      icon: "print",
      description:
        "Dari galeri digital menjadi kenangan yang bisa disentuh. Tersedia cetak foto dan postcard.",
      image: "/assets/img/service-0.webp",
    },
    {
      id: "fotografer",
      name: "Fotografer Digicam Event",
      price: 150000,
      unit: "/sesi",
      icon: "aperture",
      description:
        "Dokumentasi hangat untuk hari istimewa, acara kecil, dan momen kebersamaan.",
    },
    {
      id: "transfer",
      name: "Transfer Data Kamera",
      price: 15000,
      unit: "/layanan",
      icon: "folder",
      description:
        "Pindahkan hasil jepretan dari kartu memori ke perangkatmu dengan mudah.",
    },
    {
      id: "backup",
      name: "Backup Foto & Video",
      price: 25000,
      unit: "/layanan",
      icon: "shield",
      description:
        "Bantu amankan kenangan di penyimpanan milikmu. Kapasitas dikonfirmasi sebelum proses.",
    },
  ],
  faqs: [
    {
      id: "cara-beli",
      category: "Produk Digital",
      question: "Bagaimana cara membeli dan menerima produk digital?",
      answer:
        "Pilih produk, isi nama, email dan WhatsApp saat checkout, lalu bayar melalui Midtrans. Setelah pembayaran terverifikasi, tautan unduhan dikirim hanya ke email yang kamu isi. Periksa folder spam juga.",
    },
    {
      id: "preset-kirim",
      category: "Produk Digital",
      question: "Berapa lama preset dikirim ke email?",
      answer:
        "Email diproses setelah notifikasi pembayaran berhasil diterima. Jika belum masuk, cek folder spam atau gunakan halaman Kirim Ulang Tautan dengan email dan nomor pesanan yang sama.",
    },
    {
      id: "instalasi",
      category: "Produk Digital",
      question: "Apakah ada panduan instalasi preset?",
      answer:
        "Ada. Setiap produk menyertakan panduan sesuai formatnya. Preset DNG dapat digunakan di Lightroom Mobile, sedangkan XMP untuk versi Lightroom Desktop yang kompatibel. Periksa kompatibilitas di detail produk.",
    },
    {
      id: "layanan-kirim",
      category: "Layanan",
      question: "Apakah layanan printing bisa dikirim ke luar kota?",
      answer:
        "Bisa. Isi alamat pengiriman saat mengajukan layanan. Admin akan mengonfirmasi pilihan pengiriman dan ongkir secara manual.",
    },
  ],
  orders: [],
  service_requests: [],
  admins: [],
  admin_audit_logs: [],
  download_tokens: [],
  admin_sessions: [],
  settings: [
    {
      id: "site",
      name: "Evarti Store",
      whatsapp: process.env.WHATSAPP_NUMBER || "",
      instagram: process.env.INSTAGRAM_URL || "",
      email: process.env.CONTACT_EMAIL || "",
      tagline: "Weaving stories into your life",
    },
  ],
};
