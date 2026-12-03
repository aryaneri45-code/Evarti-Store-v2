# Evarti Store

Evarti Store adalah toko online untuk preset Lightroom, panduan warna foto, dan layanan kreatif. Preset adalah setelan warna siap pakai yang bisa kamu terapkan ke foto di Lightroom. Di beranda, kamu bisa membandingkan tampilan foto sebelum dan sesudah perubahan warna, melihat preset pilihan, dan membaca ringkasan ulasan.

## Apa yang tersedia?

| Bagian toko | Yang bisa kamu lakukan |
| --- | --- |
| **Preset Lightroom** | Jelajahi preset satuan, paket satu seri, dan bundel. Buka detail produk untuk melihat contoh hasil, isi paket, dan keterangan kompatibilitas Lightroom. |
| **Produk Digital** | Temukan panduan warna iPhone, pengaturan kamera iPhone, dan resep warna untuk kamera digital (digicam). |
| **Layanan Tambahan** | Ajukan kebutuhan seperti cetak foto, dokumentasi acara, atau transfer data kamera. Tim Evarti akan menghubungi kamu untuk mengonfirmasi jadwal dan harga akhir. |
| **Bantuan dan Kontak** | Baca jawaban atas pertanyaan umum, cari informasi kontak Evarti, atau minta tautan unduhan baru. |

**Evarti Goes To** adalah layanan acara di wilayah Yogyakarta. Halaman agenda publik muncul ketika pengelola mengaktifkannya.

## Cara membeli dan menerima file

1. **Pilih produk.** Cek contoh hasil, isi paket, dan perangkat atau aplikasi yang didukung.
2. **Ikuti tombol pembelian.** Jika muncul **Beli di Lynk.id**, lanjutkan di toko Evarti di Lynk.id. Jika muncul **Tambah**, masukkan produk ke keranjang Evarti dan bayar melalui Midtrans. Kamu bisa menyelesaikan pembelian di Evarti sebagai tamu.
3. **Periksa email.** Untuk pesanan melalui Evarti Store, tautan file dikirim ke alamat email yang kamu isi setelah pembayaran terverifikasi. Setiap tautan berlaku 48 jam dan dapat dipakai maksimal tiga kali.

Jika tautan kedaluwarsa, buka **Kirim Ulang Tautan** dan gunakan nomor pesanan serta email yang sama dengan saat pembelian.

## Untuk pengelola toko

Tambahkan `/admin/login` di akhir alamat toko untuk membuka panel admin. Lewat panel ini, pengelola bisa memperbarui katalog dan kontak, mengunggah file digital, memeriksa pesanan, serta menanggapi pengajuan layanan. Pengelola juga bisa mengatur jadwal Evarti Goes To dan memperbarui pertanyaan umum.

## Coba di komputer sendiri

Siapkan **Node.js 22 atau lebih baru**. Buka terminal di dalam folder proyek dan jalankan kedua perintah berikut.

```sh
npm ci
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser. Secara bawaan, proyek berjalan dalam mode demo dan menyimpan data di komputer. Kamu bisa melihat katalog contoh dan mencoba formulir layanan tanpa menyiapkan database atau layanan pembayaran.

<details>
<summary>Mencoba pembelian dan panel admin</summary>

1. Salin [`backend/.env.example`](backend/.env.example) menjadi `backend/.env` jika file itu belum ada.
2. Untuk mencoba pembelian, atur `PAYMENT_MODE=simulation`, lalu hentikan dan jalankan ulang server. Tambahkan salah satu panduan dari **Produk Digital** ke keranjang, isi data contoh, dan pilih **Buat Pesanan Simulasi**. Kamu akan melihat halaman pesanan berhasil. Simulasi hanya mencatat pesanan uji di panel admin.
3. Untuk masuk ke panel admin, buka terminal kedua di folder proyek dan jalankan `npm run admin:create`. Masukkan email dan kata sandi minimal 12 karakter. Kata sandi terlihat saat diketik di terminal. Setelah akun dibuat, buka [http://localhost:3000/admin/login](http://localhost:3000/admin/login).

Untuk melihat Evarti Goes To di toko demo, atur `EVARTI_GOES_TO_ENABLED=true` di `backend/.env`, lalu jalankan ulang server.

</details>

<details>
<summary>Membuka demo dari ponsel di Wi-Fi yang sama</summary>

Ubah pengaturan berikut di `backend/.env`. Ganti contoh `192.168.1.16` dengan alamat IP komputer yang menjalankan Evarti Store.

```env
HOST=0.0.0.0
PORT=3000
APP_URL=http://192.168.1.16:3000
ALLOWED_ORIGINS=http://localhost:3000
```

Jalankan ulang server dan buka `http://192.168.1.16:3000` dari ponsel. `APP_URL` menentukan alamat utama yang dipakai di tautan email. Masukkan alamat tambahan yang perlu mengirim formulir ke `ALLOWED_ORIGINS`, dipisahkan dengan koma.

</details>

## Informasi teknis

Tampilan toko dibuat dengan HTML, CSS, dan JavaScript. Aplikasi memakai Node.js dan Express untuk melayani halaman dan memproses permintaan. Toko publik memakai MySQL, Midtrans untuk pembayaran, dan SMTP untuk pengiriman email.

<details>
<summary>Menyiapkan toko untuk digunakan pelanggan</summary>

1. **Database dan admin.** Siapkan MySQL 8. Isi `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, dan `DB_NAME` di `backend/.env`. Jalankan `npm run db:init` untuk menyiapkan tabel dan katalog awal, pilih `DATA_DRIVER=mysql`, lalu jalankan `npm run admin:create`. Akun dan data demo disimpan terpisah dari MySQL.
2. **Alamat toko.** Gunakan `NODE_ENV=production`, isi `APP_URL` dengan alamat HTTPS toko, dan buat `SESSION_SECRET` acak yang panjangnya minimal 32 karakter. Contoh pengaturan proses dan Cloudflare Tunnel tersedia di [`deploy/`](deploy/). Untuk Tunnel yang terhubung dari mesin yang sama, gunakan `HOST=127.0.0.1` dan aktifkan `TRUST_PROXY=true` jika aplikasi menerima permintaan melalui proxy lokal yang tepercaya.
3. **Pembayaran dan email.** Atur `PAYMENT_MODE=midtrans`, masukkan `MIDTRANS_SERVER_KEY`, dan gunakan nilai `MIDTRANS_PRODUCTION` yang sesuai dengan lingkungan Midtrans. Daftarkan `/api/payments/notification` pada domain toko sebagai alamat notifikasi Midtrans. Isi pengaturan SMTP dan `MAIL_FROM` untuk mengirim tautan unduhan kepada pembeli.
4. **Isi toko dan uji alurnya.** Unggah file produk yang siap dijual, periksa harga, kontak, jadwal, dan materi contoh. Uji pembayaran dengan akun sandbox Midtrans sampai email diterima dan file bisa diunduh sebelum menerima pesanan pelanggan.

Jika database sudah dibuat atau akun aplikasi tidak memiliki izin membuat database, lihat opsi `npm run db:init -- --help`. Untuk katalog lama, `npm run catalog:import-presets` menambahkan preset dari katalog bawaan dan mempertahankan perubahan pada preset yang sudah diimpor.

</details>

<details>
<summary>Menjalankan pengujian</summary>

```sh
npm run check
npm test
npx playwright install chromium
npm run test:e2e
```

Perintah tersebut memeriksa sintaks JavaScript, menguji logika aplikasi, dan mencoba alur utama toko di browser desktop serta ponsel. Pengujian memakai data sementara.

</details>

File pengaturan lokal `backend/.env` dan dokumen internal dalam `docs/` disimpan di luar pelacakan Git.
