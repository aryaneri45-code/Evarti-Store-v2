# PRD — Website Evarti Store

| **Versi** | 1.4 (Draft) |
| **Tanggal** | 11 November 2026 |
| **Status** | Draft untuk review |
| **Catatan** | Versi 1.3 memasukkan keputusan produk dari pemilik (lihat bagian 1.5), identitas visual dari logo, tech stack kustom (JavaScript murni + Node.js + MySQL), rencana hosting (VPS + Cloudflare Tunnel), dan login admin. Bagian bertanda *(asumsi)* masih perlu dikonfirmasi. |

---

## 1. Ringkasan

**Evarti Store** adalah website untuk menjual produk digital (preset dan panduan fotografi) serta menawarkan layanan penyewaan kamera beserta layanan pendukungnya. Website juga menjadi pusat informasi untuk agenda booth **Evarti Goes To**.

### 1.1 Fungsi Utama
Menjual produk digital serta menawarkan penyewaan kamera dan layanan pendukung.

### 1.2 Tujuan Bisnis
1. Meningkatkan penjualan produk digital (Preset Lightroom, iPhone Preset PDF, iPhone Setting PDF, Digicam Setting).
2. Mempermudah calon penyewa mengajukan sewa kamera secara online.
3. Meningkatkan kunjungan ke booth lewat informasi jadwal dan lokasi yang jelas.
4. Mengurangi beban admin dengan menyediakan panduan, ketentuan, dan FAQ yang lengkap.
5. Mengenalkan layanan tambahan (properti kamera, printing, fotografer digital camera, transfer, backup data) sebagai sumber pendapatan tambahan.

### 1.3 Target Pengguna
| Persona | Kebutuhan |
|---|---|
| **Pembeli produk digital** | Melihat pratinjau, memahami kompatibilitas, membayar, dan langsung mengunduh produk. |
| **Penyewa kamera** | Membandingkan kamera, melihat contoh hasil, mengetahui tarif dan ketentuan, lalu mengajukan sewa. |
| **Pengunjung booth / event** | Mengetahui jadwal, lokasi, kamera yang tersedia, tarif, dan cara penyewaan di booth. |
| **Pengguna layanan tambahan** | Menemukan dan memesan printing, fotografer, transfer, dan backup data. |
| **Admin Evarti** | Mengelola produk, pesanan, sewa, jadwal booth, dan konten tanpa bantuan developer. |

### 1.4 Metrik Keberhasilan *(asumsi, sesuaikan target)*
- Conversion rate pembelian produk digital.
- Jumlah pengajuan sewa kamera per bulan.
- Klik pada tombol utama (Beli Produk Digital, Sewa Kamera, Lihat Jadwal Booth).
- Jumlah pertanyaan masuk ke admin (diharapkan turun karena panduan jelas).
- Waktu muat halaman utama di perangkat mobile < 3 detik.

### 1.5 Keputusan Produk
| Topik | Keputusan |
|---|---|
| Pembayaran | Midtrans (kemungkinan besar) |
| Sewa kamera | Konfirmasi **manual oleh admin**, tidak ada pembayaran otomatis saat pengajuan |
| Checkout | **Sebagai tamu** (tanpa akun pelanggan) |
| Wilayah layanan | Dapat **dikirim ke luar kota** |
| Pengelola konten dan jadwal booth | Admin |
| Logo | Sudah ada (lihat bagian 7) |
| Warna dan font | Usulan di bagian 7 **disetujui** |
| Teknologi | Kustom: frontend HTML/CSS/JavaScript murni, backend Node.js + Express 5, database MySQL (bagian 8) |
| Syarat identitas sewa | KTP atau kartu pelajar |
| Ekspedisi | Belum ditentukan, diputuskan seiring berjalan |
| Ongkir | **Diisi manual oleh admin** (tanpa integrasi API ongkir di MVP) |
| Pengiriman produk digital | **Hanya lewat email** berisi tautan unduhan |
| Kisaran harga awal | Rp15.000 sampai Rp80.000, dapat berubah (harga disimpan di database dan dapat diubah admin) |
| Hosting | VPS yang diakses lewat **Cloudflare Tunnel**, server dikelola sendiri (bagian 8.5) |
| Retensi foto identitas | Dihapus **7 hari setelah sewa selesai** |
| Jaminan/deposit | Belum dipastikan |
| Login admin | Login khusus pengelola website (bagian 4.8), tanpa pendaftaran publik |

---

## 2. Ruang Lingkup

### 2.1 Dalam Lingkup (MVP)
- 7 kelompok halaman: Beranda, Produk Digital, Detail Produk, Sewa Kamera, Evarti Goes To, Layanan Tambahan, Kontak & Panduan.
- Pembelian dan pengiriman produk digital.
- Formulir pengajuan sewa kamera.
- Informasi jadwal booth dan layanan tambahan.
- Panel admin dasar.

### 2.2 Di Luar Lingkup (tahap berikutnya) *(asumsi)*
- Aplikasi mobile native.
- Sistem akun dengan loyalti/poin.
- Pembayaran otomatis untuk sewa kamera (di MVP: pengajuan lalu konfirmasi manual admin).
- Akun pelanggan dan riwayat pesanan (MVP: checkout tamu).
- Multi-bahasa (MVP: Bahasa Indonesia).

---

## 3. Struktur Informasi

### 3.1 Menu Navigasi
`Beranda` · `Produk Digital` · `Sewa Kamera` · `Evarti Goes To` · `Layanan Tambahan` · `Kontak`

### 3.2 Peta Halaman
| Halaman | Isi Utama |
|---|---|
| **Beranda** | Pengenalan Evarti, produk pilihan, kamera, agenda booth, dan layanan |
| **Produk Digital** | Preset Lightroom, iPhone Preset PDF, iPhone Setting PDF, dan Digicam Setting |
| **Detail Produk** | Pratinjau, isi produk, kompatibilitas, harga, panduan, dan pembelian |
| **Sewa Kamera** | Katalog kamera, contoh hasil, tarif, durasi, ketentuan, dan pengajuan sewa |
| **Evarti Goes To** | Jadwal, lokasi booth, kamera, tarif, dan cara penyewaan |
| **Layanan Tambahan** | Sewa properti/perlengkapan kamera, printing, fotografer digital camera, transfer, dan backup data |
| **Kontak & Panduan** | Bantuan pembelian, penyewaan, ketentuan, dan kontak admin |

### 3.3 Susunan Beranda
Pengenalan → Produk Digital → Sewa Kamera → Evarti Goes To → Layanan Tambahan → Panduan

### 3.4 Tombol Utama (CTA)
1. **Beli Produk Digital**
2. **Sewa Kamera**
3. **Lihat Jadwal Booth**

---

## 4. Kebutuhan Fungsional

Prioritas: **P0** = wajib MVP, **P1** = penting, **P2** = nice to have.

### 4.1 Beranda
| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-1.1 | Menampilkan bagian hero berisi pengenalan Evarti dan tiga tombol utama. | P0 |
| FR-1.2 | Menampilkan bagian sesuai urutan: pengenalan, produk digital, sewa kamera, Evarti Goes To, layanan tambahan, panduan. | P0 |
| FR-1.3 | Menampilkan produk pilihan dan kamera unggulan yang dapat diatur admin. | P0 |
| FR-1.4 | Menampilkan agenda booth terdekat secara otomatis dari data jadwal. | P1 |

### 4.2 Produk Digital & Detail Produk
| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-2.1 | Daftar produk dengan kategori: Preset Lightroom, iPhone Preset PDF, iPhone Setting PDF, Digicam Setting. | P0 |
| FR-2.2 | Halaman detail menampilkan pratinjau (galeri sebelum/sesudah), isi produk, kompatibilitas (perangkat/aplikasi/versi), harga, dan panduan penggunaan. | P0 |
| FR-2.3 | Tombol beli dan checkout **sebagai tamu** (nama, email, nomor WhatsApp) dengan pembayaran via **Midtrans** (metode yang diaktifkan mengikuti akun Midtrans, misalnya QRIS, e-wallet, virtual account, transfer bank). | P0 |
| FR-2.4 | Setelah Midtrans mengirim notifikasi pembayaran berhasil, sistem mengirim **email berisi tautan unduhan** ke alamat pembeli. Produk digital **tidak** dikirim lewat saluran lain (WhatsApp, dsb.). Halaman konfirmasi hanya memberi tahu bahwa email telah dikirim, dan pembeli perlu mengisi alamat email dengan benar saat checkout. | P0 |
| FR-2.7 | Kirim ulang tautan: pembeli memasukkan email dan nomor pesanan, lalu sistem mengirim ulang tautan ke email yang sama saat checkout. | P0 |
| FR-2.5 | Tautan unduhan berbatas waktu/jumlah unduhan untuk mengurangi penyalahgunaan. | P1 |
| FR-2.6 | Kode promo/diskon. | P2 |

### 4.3 Sewa Kamera
| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-3.1 | Katalog kamera dengan foto, spesifikasi singkat, dan status ketersediaan. | P0 |
| FR-3.2 | Contoh hasil foto/video per kamera. | P0 |
| FR-3.3 | Tarif per durasi (misalnya 24 jam, 2 hari, mingguan) dan ketentuan sewa (jaminan, denda, syarat identitas). | P0 |
| FR-3.4 | Formulir pengajuan sewa: data penyewa, kamera, tanggal mulai–selesai, metode ambil/kirim, catatan. | P0 |
| FR-3.5 | Pengecekan ketersediaan kamera berdasarkan tanggal (kalender). | P1 |
| FR-3.6 | Pengajuan diteruskan ke admin (email/WhatsApp). Admin **mengonfirmasi secara manual** (ketersediaan, total biaya, ongkir, jaminan), lalu mengirim instruksi pembayaran ke penyewa (tautan pembayaran Midtrans atau transfer manual). | P0 |
| FR-3.8 | Penyewa memilih metode: **ambil di tempat** atau **kirim ke alamat**, termasuk luar kota. Untuk pengiriman: alamat lengkap dan estimasi hari kirim (pergi dan kembali). **Ongkir diisi manual oleh admin** setelah pengajuan masuk, lalu dicantumkan pada konfirmasi ke penyewa. | P0 |
| FR-3.9 | Ketentuan khusus sewa luar kota: jaminan/deposit, asuransi atau tanggung jawab kerusakan selama pengiriman, dan kebijakan keterlambatan pengembalian. Besaran jaminan ditetapkan kemudian. | P0 |
| FR-3.11 | Verifikasi identitas: penyewa mengunggah foto **KTP atau kartu pelajar** pada formulir. File hanya dapat dilihat admin dan tidak pernah tampil publik. File **dihapus otomatis 7 hari setelah sewa ditandai selesai** lewat job terjadwal (misalnya `node-cron`). Untuk pengajuan yang ditolak atau dibatalkan, file dihapus dengan jadwal yang sama dihitung dari status akhir *(asumsi)*. | P0 |
| FR-3.10 | Status pengajuan dapat dilacak oleh penyewa lewat tautan unik yang dikirim via email/WhatsApp (tanpa akun). | P1 |
| FR-3.7 | Penambahan layanan tambahan (properti, transfer data, dll.) langsung pada formulir sewa. | P2 |

### 4.4 Evarti Goes To
| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-4.1 | Daftar jadwal booth (tanggal, event, lokasi) dengan penanda event mendatang dan selesai. | P0 |
| FR-4.2 | Detail lokasi booth dengan tautan peta. | P0 |
| FR-4.3 | Informasi kamera yang tersedia, tarif khusus booth, dan cara penyewaan di tempat. | P0 |
| FR-4.4 | Pengingat/notifikasi jadwal booth (misalnya via WhatsApp atau email). | P2 |

### 4.5 Layanan Tambahan
| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-5.1 | Menampilkan layanan: sewa properti/perlengkapan kamera, printing, fotografer digital camera, transfer, dan backup data. | P0 |
| FR-5.2 | Setiap layanan memiliki deskripsi, harga/estimasi, dan tombol pesan/konsultasi. | P0 |
| FR-5.3 | Formulir pemesanan layanan terhubung ke admin, dikonfirmasi manual seperti sewa kamera. | P1 |
| FR-5.4 | Layanan yang memerlukan pengiriman fisik (printing, perlengkapan kamera) mendukung pengiriman luar kota. | P1 |

### 4.6 Kontak & Panduan
| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-6.1 | Panduan pembelian produk digital (cara bayar, cara unduh, masalah umum). | P0 |
| FR-6.2 | Panduan penyewaan dan ketentuan (syarat, denda, pembatalan). | P0 |
| FR-6.3 | Kontak admin (WhatsApp, Instagram, email) dengan tombol aksi cepat. | P0 |
| FR-6.4 | FAQ yang dapat dicari. | P1 |

### 4.7 Panel Admin *(asumsi)*
| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-7.1 | Kelola produk digital (CRUD, unggah file, harga, pratinjau). | P0 |
| FR-7.2 | Kelola pesanan dan verifikasi pembayaran. | P0 |
| FR-7.3 | Kelola katalog kamera, tarif, dan ketersediaan. | P0 |
| FR-7.4 | Kelola pengajuan sewa (setujui/tolak/ubah status, isi total biaya dan ongkir, kirim instruksi pembayaran). | P0 |
| FR-7.5 | Kelola jadwal booth, layanan tambahan, dan konten panduan/FAQ (admin adalah pengelola konten harian, jadi antarmuka harus sederhana). | P0 |
| FR-7.6 | Laporan ringkas penjualan dan penyewaan. | P2 |

### 4.8 Login Admin (Pengelola Website)
Hanya pengelola website yang dapat masuk ke panel admin. Pelanggan tidak memiliki akun (checkout tamu), jadi login ini khusus admin.

| ID | Kebutuhan | Prioritas |
|---|---|---|
| FR-8.1 | Halaman login admin (`/admin/login`) dengan email/username dan kata sandi. Semua halaman dan endpoint admin menolak akses tanpa sesi yang sah. | P0 |
| FR-8.2 | **Tanpa pendaftaran publik.** Akun admin pertama dibuat lewat skrip server (`scripts/create-admin.js`) atau seed, dan akun berikutnya ditambahkan oleh admin utama. | P0 |
| FR-8.3 | Kata sandi disimpan sebagai hash `bcrypt`, tidak pernah dalam bentuk asli. Kebijakan kata sandi: minimal 12 karakter *(asumsi)*. | P0 |
| FR-8.4 | Sesi memakai cookie `HttpOnly`, `Secure`, `SameSite=Strict`. Sesi berakhir otomatis setelah tidak aktif 30 menit dan maksimal 8 jam *(asumsi)*. Tombol **logout** menghapus sesi di server. | P0 |
| FR-8.5 | Perlindungan brute force: pembatasan percobaan login per IP dan per akun (misalnya 5 gagal, kunci 15 menit) *(asumsi)*. Pesan error tidak membedakan "email salah" dan "kata sandi salah". | P0 |
| FR-8.6 | Perlindungan CSRF pada semua aksi yang mengubah data (token CSRF atau pemeriksaan origin selain `SameSite`). | P0 |
| FR-8.7 | Admin dapat **mengganti kata sandi sendiri**. Jika lupa, admin utama dapat mengatur ulang lewat panel atau skrip server. | P0 |
| FR-8.8 | Peran: **admin utama** (kelola akun admin lain dan semua modul) dan **admin** (kelola konten, pesanan, dan sewa) *(asumsi)*. | P1 |
| FR-8.9 | Catatan aktivitas (audit log): login berhasil/gagal, perubahan status sewa, penghapusan data, dan akses ke foto identitas penyewa. | P1 |
| FR-8.10 | Verifikasi dua langkah (TOTP) untuk akun admin. | P2 |
| FR-8.11 | Lapisan tambahan di depan `/admin` memakai **Cloudflare Access** (opsional, karena situs sudah lewat Cloudflare Tunnel), sehingga halaman admin tidak bisa dibuka sembarang orang. | P2 |

Alur login: `/admin/login` → isi kredensial → server memverifikasi (bcrypt) dan membuat sesi → diarahkan ke ringkasan admin → sesi habis atau logout → kembali ke login.

---

## 5. Alur Pengguna Utama

**A. Membeli produk digital**
Beranda/Produk Digital → Detail Produk → Beli → Checkout sebagai tamu (nama, email, WhatsApp) → Bayar via Midtrans → Konfirmasi → Unduh produk via email/halaman konfirmasi.

**B. Menyewa kamera**
Sewa Kamera → Pilih kamera → Cek tarif, durasi, ketentuan → Isi formulir pengajuan (ambil di tempat atau kirim, termasuk luar kota) → Admin mengonfirmasi manual (ketersediaan, total, ongkir, jaminan) → Penyewa menerima instruksi pembayaran (tautan Midtrans atau transfer) → Pengambilan atau pengiriman → Pengembalian.

**C. Mencari booth**
Beranda → Lihat Jadwal Booth → Pilih event → Lihat lokasi, kamera, dan tarif → Datang ke booth atau ajukan sewa.

**D. Memesan layanan tambahan**
Layanan Tambahan → Pilih layanan → Isi formulir/hubungi admin → Konfirmasi harga dan jadwal.

**E. Admin masuk dan mengelola**
`/admin/login` → Isi kredensial → Ringkasan admin → Kelola produk, pesanan, sewa, booth, layanan, FAQ → Logout.

---

## 6. Kebutuhan Non-Fungsional

| Aspek | Kebutuhan |
|---|---|
| **Performa** | Halaman utama dimuat < 3 detik di jaringan 4G; gambar dioptimalkan (WebP, lazy loading). |
| **Responsif** | Mobile-first; mayoritas pengguna diperkirakan mengakses lewat ponsel. |
| **Keamanan** | HTTPS, perlindungan file produk digital, validasi input, perlindungan data pribadi (KTP/identitas penyewa disimpan terenkripsi dan akses dibatasi). |
| **Aksesibilitas** | Kontras warna memadai, teks alternatif gambar, navigasi keyboard. |
| **SEO** | Judul/meta tiap halaman, URL ramah, data terstruktur produk. |
| **Ketersediaan** | Uptime target 99%. |
| **Analitik** | Pelacakan klik CTA, funnel pembelian, dan pengajuan sewa. |
| **Integrasi** | Midtrans (pembayaran dan notifikasi webhook), email transaksional (pengiriman tautan unduhan dan konfirmasi sewa), WhatsApp (tombol kontak dan komunikasi admin dengan penyewa). Ongkir diisi manual admin di MVP; integrasi API ongkir (misalnya RajaOngkir atau Biteship) ditunda sampai ekspedisi ditentukan. |
| **Kepatuhan** | Kebijakan privasi dan syarat & ketentuan sesuai UU Pelindungan Data Pribadi. |

---

## 7. Desain & Identitas Visual

### 7.1 Logo
- Logo **Evarti** sudah tersedia (file `EVARTI-LOGO.ai`, berisi beberapa versi).
- Wordmark huruf kecil "evarti" dengan huruf berkarakter (serif kontras tinggi), ikon pita/simpul di atasnya, dan tagline **"Weaving stories into your life"**.
- Pakai tagline pada hero beranda dan footer.
- Siapkan ekspor web: SVG (header dan footer), PNG transparan, favicon (ikon pita saja), dan gambar untuk berbagi sosial (OG image).

### 7.2 Warna *(usulan, diambil dari logo, belum ditetapkan)*
| Peran | Warna | Catatan |
|---|---|---|
| Primer (rust) | `#B45219` | Warna wordmark. Cocok untuk tombol utama, tautan, dan judul. Kontras ke putih sekitar 5:1, aman untuk teks. |
| Sekunder (terracotta) | `#D37058` | Warna ikon pita dan tagline. Kontras ke putih sekitar 3,4:1, jadi pakai untuk elemen dekoratif, ikon, dan teks besar saja, bukan teks isi. |
| Latar hangat | `#FBF6F1` | Latar halaman, memberi nuansa hangat. *(asumsi)* |
| Latar lembut | `#F9EDEA` | Blok/kartu aksen (warna ini muncul sebagai tint di logo). |
| Teks | `#2B1A12` | Cokelat sangat gelap untuk teks isi. *(asumsi)* |

### 7.3 Font *(usulan, belum ditetapkan)*
- **Judul**: serif display dengan kontras tinggi agar senada dengan wordmark, misalnya *Fraunces* atau *DM Serif Display* (Google Fonts, gratis).
- **Isi dan antarmuka**: sans-serif bersih yang terbaca di ponsel, misalnya *DM Sans* atau *Inter*.
- Jika font asli wordmark diketahui, sebut agar bisa dicocokkan.

### 7.4 Prinsip Desain
- Bahasa: Indonesia.
- Visual-sentris: banyak foto contoh hasil dan before-after preset, dengan nuansa hangat sesuai warna logo.
- Tabel dan blok informasi mudah dipindai; tarif dan ketentuan (termasuk ongkir dan jaminan) ditampilkan jelas, tanpa biaya tersembunyi.
- Tiga tombol utama selalu mudah dijangkau (hero beranda dan header). Tombol utama memakai warna primer.
- Materi yang masih dibutuhkan: foto produk dan kamera, contoh before-after preset, contoh hasil kamera, copy produk, dan syarat sewa.

---

## 8. Tech Stack

Pemilik memilih stack kustom berbasis JavaScript tanpa framework frontend.

### 8.1 Stack yang Dipilih
| Bagian | Bahasa / tool | Kegunaan |
|---|---|---|
| Frontend | HTML, CSS, JavaScript murni | Struktur halaman, tampilan, katalog, dan keranjang |
| Backend | JavaScript, Node.js, Express 5 | Menjalankan server dan REST API |
| Database | MySQL dan SQL | Menyimpan produk, kategori, pesanan, sewa, dan struktur data toko |
| Koneksi database | mysql2 | Menghubungkan backend dengan MySQL |
| Konfigurasi | dotenv | Membaca pengaturan dari file `.env` |
| Middleware | CORS dan Helmet | Mengatur akses lintas origin dan header keamanan |
| Pengembangan | npm dan nodemon | Mengelola dependensi dan restart otomatis backend |
| Pengujian | Playwright | Tes browser desktop/mobile dan screenshot |
| Server lokal frontend | Python 3 `http.server` | Menyajikan file frontend saat pengembangan |
| Version control | Git | Mengelola riwayat perubahan |

Frontend memakai kode langsung, tanpa React, Vue, atau Tailwind. Python hanya dipakai sebagai server file lokal; bahasa utama aplikasinya JavaScript.

### 8.2 Tambahan yang Dibutuhkan *(usulan)*
Stack di atas belum mencakup beberapa kebutuhan PRD. Karena semuanya dibangun sendiri, komponen berikut perlu ditambahkan:

| Kebutuhan | Usulan | Alasan |
|---|---|---|
| Pembayaran | `midtrans-client` (Snap) | Membuat transaksi dan memverifikasi notifikasi webhook Midtrans di backend. |
| Autentikasi admin | `express-session` dengan penyimpanan sesi di MySQL (misalnya `express-mysql-session`), `bcrypt`, `express-rate-limit`, perlindungan CSRF | Sesi berbasis cookie `HttpOnly` lebih aman untuk panel web satu origin daripada JWT di `localStorage`, dan sesi bisa dicabut dari server. Detail kebutuhan di 4.8. |
| Unggah file | `multer` | Unggah file produk digital (admin) dan foto KTP/kartu pelajar (penyewa). |
| Penyimpanan file | Folder di luar direktori publik, atau object storage privat | File produk dan identitas tidak boleh bisa diakses lewat URL langsung. |
| Tautan unduhan | Token acak berbatas waktu/jumlah unduhan | Mengamankan produk digital pada checkout tamu. |
| Email transaksional | `nodemailer` dengan penyedia SMTP | Satu-satunya saluran pengiriman produk digital, jadi keandalan email kritis (lihat 8.5). |
| Job terjadwal | `node-cron` | Menghapus foto identitas 7 hari setelah sewa selesai dan membersihkan token unduhan kedaluwarsa. |
| Validasi dan pembatasan | `express-validator` atau `zod`, `express-rate-limit` | Melindungi formulir dan endpoint dari input buruk dan spam. |
| Hosting | VPS + Cloudflare Tunnel | Lihat 8.5. |

### 8.3 Konsekuensi Memakai Stack Kustom
- **Panel admin harus dibangun sendiri** (produk, pesanan, sewa, jadwal booth, FAQ). Ini porsi pekerjaan besar dan masuk Fase 1 karena admin adalah pengelola konten harian.
- **Midtrans**: backend wajib memverifikasi signature webhook sebelum menandai pesanan lunas dan mengirim file.
- **Frontend JavaScript murni**: pisahkan kode per halaman dan per modul (misalnya `api.js`, `cart.js`, komponen tampilan) agar tetap rapi tanpa framework. Katalog, keranjang, dan formulir dirender lewat JavaScript yang memanggil REST API.
- **SEO**: halaman yang dirender di sisi klien kurang ramah mesin pencari. Untuk halaman produk dan kamera, sebaiknya server mengirim HTML dasar (judul, meta, deskripsi) atau memakai halaman statis yang diisi data.
- **Pengujian**: Playwright dipakai untuk alur utama (beli produk, ajukan sewa, admin) di ukuran desktop dan mobile.
- **Perawatan**: pembaruan keamanan dependensi dan backup database menjadi tanggung jawab tim, tidak ditangani platform.

### 8.4 Struktur Data Awal *(usulan)*
`categories`, `products`, `product_files`, `orders`, `order_items`, `download_tokens`, `cameras`, `rental_requests` (termasuk metode ambil/kirim, alamat, status, total, ongkir, jaminan), `rental_id_documents`, `booth_events`, `services`, `service_requests`, `faqs`, `admins` (email/username, hash kata sandi, peran, status aktif, percobaan gagal, waktu kunci), `admin_sessions`, `admin_audit_logs`.

### 8.5 Hosting dan Operasional (VPS + Cloudflare Tunnel, dikelola sendiri)
Backend, database, dan file berjalan di VPS yang dikelola sendiri, dan situs diakses publik lewat Cloudflare Tunnel (`cloudflared`).

Kebutuhan dan catatan:
- **Tanpa port publik terbuka**: tunnel membuat koneksi keluar ke Cloudflare, jadi firewall VPS dapat menutup semua port masuk selain akses admin server (misalnya SSH dengan kunci, bukan kata sandi).
- **Webhook Midtrans** harus bisa menjangkau backend lewat hostname publik tunnel. Alamat ini didaftarkan di dashboard Midtrans, dan endpoint webhook memverifikasi signature.
- **IP asli pengunjung**: di belakang Cloudflare, backend perlu membaca `CF-Connecting-IP` dan mengaktifkan `trust proxy` di Express agar rate limiting dan log memakai IP yang benar.
- **MySQL** hanya mendengarkan di localhost, tidak dibuka ke internet; gunakan pengguna database dengan hak minimal.
- **Proses**: jalankan backend dengan process manager (misalnya `pm2` atau `systemd`) agar hidup kembali otomatis; `cloudflared` juga dijalankan sebagai layanan.
- **Backup**: dump MySQL terjadwal dan salinan file produk ke lokasi di luar VPS; uji pemulihan secara berkala.
- **Pemantauan**: pantau uptime (tunnel/VPS mati berarti situs dan webhook pembayaran tidak berfungsi) dan ruang disk.
- **Pembaruan**: patch OS, Node.js, dan dependensi npm secara rutin.
- **Email**: gunakan penyedia SMTP/email transaksional dengan SPF, DKIM, dan DMARC yang benar agar email tautan unduhan tidak masuk spam.
- **Ukuran file**: file produk (preset dan PDF) kecil sehingga aman lewat tunnel; hindari menyajikan file besar atau video lewat tunnel.
- **Pengembangan lokal**: Python `http.server` untuk frontend dan nodemon untuk backend; Playwright dijalankan terhadap lingkungan lokal atau staging sebelum rilis.

### 8.6 Struktur Folder Proyek *(usulan)*
Satu repositori Git (monorepo) dengan frontend dan backend dipisah. Folder `storage/` bersifat privat dan tidak boleh dilayani sebagai file statis.

```text
evarti-store/
├── README.md
├── .gitignore                      # abaikan .env, node_modules, backend/storage, test-results
│
├── docs/
│   ├── PRD.md
│   └── api.md                      # catatan endpoint REST
│
├── frontend/                       # HTML, CSS, JavaScript murni
│   ├── index.html                  # Beranda
│   ├── produk-digital.html         # Daftar produk digital
│   ├── detail-produk.html          # Detail produk (?slug=...)
│   ├── checkout.html               # Checkout tamu + Midtrans Snap
│   ├── pesanan-selesai.html        # Info "email tautan unduhan telah dikirim"
│   ├── kirim-ulang-tautan.html     # Kirim ulang tautan (email + nomor pesanan)
│   ├── sewa-kamera.html            # Katalog kamera + ketentuan + formulir pengajuan
│   ├── status-sewa.html            # Lacak status lewat tautan unik
│   ├── evarti-goes-to.html         # Jadwal dan lokasi booth
│   ├── layanan-tambahan.html       # Layanan tambahan + formulir pesan
│   ├── kontak-panduan.html         # Panduan, FAQ, kontak admin
│   ├── 404.html
│   │
│   ├── admin/                      # Panel admin (dilindungi login)
│   │   ├── login.html
│   │   ├── index.html              # Ringkasan
│   │   ├── produk.html
│   │   ├── pesanan.html
│   │   ├── kamera.html
│   │   ├── sewa.html               # Konfirmasi manual, isi ongkir dan total
│   │   ├── booth.html
│   │   ├── layanan.html
│   │   ├── faq.html
│   │   └── js/                     # Skrip khusus admin
│   │
│   └── assets/
│       ├── css/
│       │   ├── tokens.css          # Warna, font, spasi (variabel CSS)
│       │   ├── base.css            # Reset dan tipografi
│       │   ├── layout.css          # Grid, header, footer
│       │   ├── components.css      # Tombol, kartu, tabel, formulir
│       │   └── pages/              # CSS per halaman
│       ├── js/
│       │   ├── api.js              # Pembungkus fetch ke REST API
│       │   ├── cart.js             # Keranjang
│       │   ├── utils.js            # Format rupiah, tanggal, dll.
│       │   ├── components/         # header.js, footer.js, kartu produk/kamera
│       │   └── pages/              # Satu file JS per halaman
│       ├── img/                    # Foto produk, contoh hasil, ikon
│       ├── fonts/
│       └── brand/                  # Logo (SVG/PNG), favicon, OG image
│
├── backend/                        # Node.js + Express 5
│   ├── package.json
│   ├── .env.example                # Contoh variabel: DB, Midtrans, SMTP, JWT/sesi
│   ├── src/
│   │   ├── server.js               # Titik masuk: jalankan server dan job
│   │   ├── app.js                  # Express app: Helmet, CORS, rute, static frontend
│   │   ├── config/
│   │   │   ├── env.js              # Muat dan validasi dotenv
│   │   │   ├── db.js               # Pool mysql2
│   │   │   ├── midtrans.js
│   │   │   └── mailer.js           # nodemailer
│   │   ├── routes/
│   │   │   ├── index.js
│   │   │   ├── products.routes.js
│   │   │   ├── orders.routes.js
│   │   │   ├── payments.routes.js  # Webhook Midtrans
│   │   │   ├── downloads.routes.js # Unduh via token + kirim ulang tautan
│   │   │   ├── cameras.routes.js
│   │   │   ├── rentals.routes.js
│   │   │   ├── booth.routes.js
│   │   │   ├── services.routes.js
│   │   │   ├── faq.routes.js
│   │   │   └── admin/              # auth.routes.js (login/logout/ganti sandi) + rute admin per modul
│   │   ├── controllers/            # Menangani request/response
│   │   ├── services/               # Logika bisnis (pembayaran, email, token, file)
│   │   ├── repositories/           # Query SQL per tabel
│   │   ├── middleware/
│   │   │   ├── auth.js             # Proteksi rute admin
│   │   │   ├── rateLimit.js
│   │   │   ├── upload.js           # multer (batasi tipe dan ukuran)
│   │   │   ├── validate.js
│   │   │   └── errorHandler.js
│   │   ├── validators/             # Skema validasi input
│   │   ├── jobs/
│   │   │   ├── cleanupIdentity.js  # Hapus foto KTP/kartu pelajar 7 hari setelah sewa selesai
│   │   │   └── cleanupTokens.js    # Bersihkan token unduhan kedaluwarsa
│   │   └── utils/
│   │
│   ├── database/
│   │   ├── schema.sql              # Struktur tabel awal (lihat 8.4)
│   │   ├── migrations/
│   │   └── seeds/                  # Data contoh: kategori, produk, admin awal
│   │
│   └── storage/                    # PRIVAT, di-gitignore, tidak dilayani publik
│       ├── products/               # File produk digital (preset, PDF)
│       └── identity/               # Foto KTP / kartu pelajar penyewa
│
├── tests/
│   ├── playwright.config.js        # Proyek desktop dan mobile
│   ├── e2e/                        # Beli produk, ajukan sewa, alur admin
│   └── screenshots/
│
├── scripts/
│   ├── backup-db.sh                # Dump MySQL terjadwal
│   ├── create-admin.js             # Buat akun admin pertama / atur ulang kata sandi
│   └── deploy.sh
│
└── deploy/
    ├── cloudflared.config.example.yml   # Konfigurasi Cloudflare Tunnel
    ├── ecosystem.config.js              # pm2 (atau unit systemd)
    └── nginx.example.conf               # Opsional
```

Catatan:
- **Pengembangan lokal**: frontend disajikan dengan `python3 -m http.server` (misalnya port 5500), backend dengan `nodemon` (misalnya port 3000), sehingga CORS aktif hanya di mode pengembangan.
- **Produksi**: agar sederhana, Express melayani folder `frontend/` lewat `express.static` pada satu hostname Cloudflare Tunnel, sehingga frontend dan API satu origin. Folder `backend/storage/` tidak termasuk yang dilayani.
- File produk dan foto identitas hanya diakses lewat endpoint backend (token unduhan atau sesi admin), tidak lewat URL langsung.
- Folder `.env`, `node_modules/`, `backend/storage/`, dan `tests/screenshots/` dimasukkan ke `.gitignore`.
- Nama file halaman memakai huruf kecil dan tanda hubung agar URL ramah SEO.

---

## 9. Asumsi & Risiko

| Risiko | Mitigasi |
|---|---|
| Penyalahgunaan/pembagian ulang file produk digital | Tautan unduhan terbatas, watermark pada PDF, ketentuan lisensi jelas. |
| Bentrok jadwal sewa kamera | Kalender ketersediaan dan konfirmasi manual admin sebelum pembayaran. |
| Kamera hilang atau rusak saat dikirim luar kota | Jaminan/deposit, verifikasi identitas, ketentuan tanggung jawab, dan opsi asuransi pengiriman. |
| Email tautan unduhan tidak sampai (salah ketik atau masuk spam) | Konfirmasi ulang alamat email saat checkout, SPF/DKIM/DMARC, dan fitur kirim ulang (FR-2.7). |
| VPS atau tunnel mati, situs dan webhook pembayaran terhenti | Pemantauan uptime, process manager, backup, dan prosedur pemulihan. Pembayaran yang terlewat dapat dicek ulang lewat dashboard Midtrans. |
| Data identitas penyewa (KTP/kartu pelajar) bocor | Simpan di penyimpanan privat di luar folder publik, akses hanya admin, enkripsi, dan hapus otomatis 7 hari setelah sewa selesai. Pastikan job penghapusan diuji dan dipantau. |
| Akun admin diretas (kata sandi lemah atau dicoba berulang) | Hash bcrypt, kebijakan kata sandi, pembatasan percobaan login, sesi singkat, audit log, dan opsi TOTP atau Cloudflare Access. |
| Celah keamanan pada kode kustom (pembayaran, unggah file, admin) | Helmet, validasi input, rate limiting, verifikasi webhook Midtrans, batasi tipe dan ukuran unggahan, perbarui dependensi rutin. |
| Beban pengembangan lebih besar (admin dan integrasi dibangun sendiri) | Mulai dari fitur P0, tunda fitur P2, gunakan input manual (misalnya ongkir) di MVP. |
| Informasi booth tidak diperbarui | Panel admin sederhana dan penanggung jawab konten. |
| Beban admin tinggi saat awal | Panduan lengkap, FAQ, dan tombol WhatsApp cepat. |

---

## 10. Rencana Rilis *(usulan)*

| Fase | Cakupan |
|---|---|
| **Fase 1 (MVP)** | Semua halaman statis, katalog produk, checkout dan pengiriman produk digital, formulir sewa, panel admin dasar. |
| **Fase 2** | Kalender ketersediaan, pelacakan status sewa, formulir layanan tambahan, FAQ pencarian, analitik. |
| **Fase 3** | Kode promo, notifikasi booth, laporan, akun pelanggan. |

---

## 11. Pertanyaan Terbuka

**Ditunda.** Pertanyaan terbuka sengaja dilewati untuk saat ini dan tidak menghalangi dokumen ini. Topiknya akan diputuskan belakangan:
- Penyedia email/SMTP
- Domain di Cloudflare
