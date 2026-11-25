# Ringkasan Proyek Evarti Store v2

Evarti Store v2 adalah toko web responsif untuk preset Lightroom dan panduan fotografi digital. Website menerima pengajuan layanan kreatif yang dikonfirmasi oleh kurator Evarti. Halaman publik **Evarti Goes To** ditutup sementara. Fitur sewa kamera dari [PRD awal](PRD.md) telah dibatalkan.

## Fitur yang sudah tersedia

| Area | Implementasi |
| --- | --- |
| Beranda | Kolase foto interaktif, preset pilihan, ringkasan ulasan, dan pratinjau galeri Instagram. |
| Preset Lightroom | Pencarian dan filter Single Preset, Preset Pack, serta Special Bundle. Detail menampilkan galeri, isi paket jika tersedia, dan slider **Before / After** pada preset dengan contoh foto berpasangan. |
| Produk Digital | Katalog terpisah untuk panduan iPhone dan pengaturan digicam, dengan keranjang dan checkout tamu. |
| Pembelian dan unduhan | Integrasi Midtrans Snap untuk checkout website, konfirmasi pembayaran melalui webhook, dan pengiriman tautan unduhan melalui email. Preset impor yang belum memiliki file lokal tetap dapat dibeli melalui Lynk.id. |
| Booth dan layanan | Formulir pengajuan layanan tambahan berjalan untuk publik. Agenda Evarti Goes To khusus Yogyakarta tersimpan di panel admin dan dapat dibuka kembali untuk publik lewat `EVARTI_GOES_TO_ENABLED=true`. |
| Bantuan dan footer | FAQ dengan pencarian, kirim ulang tautan, kebijakan privasi, dan syarat pembelian. Footer menampilkan logo Mastercard, Visa, OVO, GoPay, ShopeePay, dan QRIS. Metode yang tersedia ditampilkan saat checkout. |
| Panel admin | Login khusus pengelola di `/admin/login` untuk mengelola katalog, file produk, pesanan, agenda, layanan, pengajuan, FAQ, dan kontak toko. |

### Alur pembelian produk digital

Pembeli memilih produk dan mengisi checkout sebagai tamu. Server menghitung total dari katalog dan mengarahkan pembeli ke Midtrans. Setelah tanda tangan webhook dan nominal pembayaran terverifikasi, toko mengirim tautan unduhan privat melalui email. Setiap tautan berlaku **48 jam** dan dapat dipakai hingga **3 kali per produk**. Pembeli dapat meminta tautan baru dengan nomor pesanan dan email yang sama.

## Arsitektur dan struktur proyek

- **Frontend** memakai HTML, CSS, dan JavaScript murni dengan gaya Warm Atelier, font lokal Newsreader dan Plus Jakarta Sans, serta gambar WebP.
- **Backend** memakai Node.js dan Express 5 untuk menyajikan frontend dan API pada satu origin. Input divalidasi dengan Zod dan panel admin menggunakan sesi server.
- **Penyimpanan** memakai JSON persisten untuk demo lokal dan MySQL 8 untuk produksi. Skema awal MySQL memuat 11 tabel, termasuk tabel pesanan, sesi admin, dan token unduhan.
- **Integrasi** memakai REST Midtrans Snap dan SMTP melalui Nodemailer. Contoh deployment mencakup satu proses PM2 di VPS dan Cloudflare Tunnel.

| Lokasi | Isi |
| --- | --- |
| [`frontend/`](frontend/) | Halaman publik, panel admin, komponen UI, dan aset lokal. |
| [`backend/src/`](backend/src/) | Server, API, penyimpanan, katalog awal, pembayaran, dan email. |
| [`backend/database/`](backend/database/) | Skema dan skrip SQL untuk menyiapkan MySQL. |
| [`scripts/`](scripts/) | Inisialisasi database, impor preset, pembuatan admin, dan pemeriksaan sintaks. |
| [`tests/`](tests/) | Pengujian API, integrasi database, dan alur browser desktop serta mobile. |
| [`deploy/`](deploy/) | Contoh konfigurasi PM2 dan Cloudflare Tunnel. |

## Menjalankan secara lokal

Gunakan Node.js 22 atau lebih baru dan jalankan perintah ini dari direktori proyek.

```sh
npm ci
npm run dev
```

Buka `http://localhost:3000` pada konfigurasi bawaan, atau gunakan alamat `APP_URL` yang dicetak server jika konfigurasi lokal telah diubah. Aplikasi berawal dalam mode demo saat dijalankan dengan konfigurasi bawaan. Buat akun pengelola dengan `npm run admin:create`, lalu buka `/admin/login`.

Untuk mencoba halaman pesanan berhasil secara lokal, gunakan `PAYMENT_MODE=simulation`. Pesanan simulasi tercatat dengan status `simulated` dan dikecualikan dari penjualan lunas.

## Pengujian dan persiapan rilis

```sh
npm run check
npm test
npx playwright install chromium
npm run test:e2e
```

Tes API dan browser memakai penyimpanan sementara. Cakupannya meliputi katalog, checkout, webhook uji, unduhan, sesi admin, pengajuan layanan, serta layout desktop dan mobile.

Untuk produksi, siapkan MySQL, domain HTTPS, secret sesi, Midtrans, dan SMTP. Lengkapi file serta informasi produk, jadwal booth, kontak resmi, dan kebijakan toko. Uji alur dari pembayaran sandbox hingga email dan unduhan sebelum menerima transaksi nyata.

Panduan lebih lanjut tersedia di [README](README.md), [dokumentasi API](docs/api.md), [acuan desain](docs/DESIGN.md), dan [catatan QA](docs/QA.md).
