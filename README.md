# WEBSITE INI DI BUAT FULL VIBE CODING, JADI MUNGKING BANYAK BUG DAN CELAHNYA JANGAN BERHARAP LEBIH
## This website was built with a VIBE CODING approach, so there are likely to be a lot of bugs and vulnerabilities—don't expect too much.

# Evarti Store v2

Implementasi Evarti Store berdasarkan `PRD.md` dan referensi Warm Atelier desktop/mobile yang disediakan. Frontend menggunakan **HTML, CSS, JavaScript murni**; backend **Node.js + Express 5**; database produksi **MySQL 8**. Tidak menggunakan React, Vue, Tailwind, atau layanan hosting Sites; mengikuti rencana VPS + Cloudflare Tunnel pada PRD. Lingkup proyek mencakup produk digital, booth, dan layanan kreatif. Fitur sewa kamera dibatalkan; halaman, API, modul admin, dan seed-nya sudah dihapus. Data lama pada penyimpanan yang sudah ada tidak dihapus otomatis.

Preset Lightroom tersedia melalui `/preset-lightroom.html` dengan filter Single Preset, Preset Pack, dan Special Bundle. Katalog `/produk-digital.html` berisi panduan iPhone dan resep digicam. Produk dengan file lokal dapat masuk keranjang, sedangkan preset impor yang masih dijual melalui Lynk.id menaut langsung ke halaman pembeliannya.

Database baru sudah menyertakan katalog preset Evarti yang diambil dari Lynk.id. Untuk database yang sudah dipakai, `npm run catalog:import-presets` menambahkan produk baru dan mengarsipkan tiga preset contoh yang masih asli dan tanpa file. Menjalankan ulang perintah mempertahankan edit admin pada produk yang sudah diimpor. Setelah file preset diunggah lewat admin, tombol pembelian mengarah ke checkout website.

Evarti Goes To ditutup sementara di toko publik. Agenda tetap tersedia di panel admin. Untuk membuka kembali halaman dan navigasinya, atur `EVARTI_GOES_TO_ENABLED=true` di `backend/.env` lalu restart aplikasi. Cakupan agenda tetap khusus Yogyakarta.

## Jalankan lokal

Butuh Node.js 22+ dan npm.

```sh
npm install
npm run dev
```

Buka **http://localhost:3000**. Gunakan hostname yang sama dengan `APP_URL` untuk formulir (pemeriksaan origin). Express melayani frontend dan API dari satu origin, sehingga tidak perlu menjalankan server Python terpisah.

Tanpa konfigurasi, aplikasi memakai mode demo lokal. Katalog, formulir, CRUD dan admin bekerja dengan data JSON persisten di `backend/storage/demo-data.json`. Tidak ada pembayaran simulasi yang dianggap lunas. Tanpa Midtrans checkout menampilkan alasan pembayaran belum aktif. Tanpa SMTP email disimpan di outbox privat `backend/storage/outbox/` dan tidak dinyatakan terkirim ke pelanggan. Mode demo ditolak saat `NODE_ENV=production`.

## Akses lewat IP jaringan lokal

Untuk membuka toko dari perangkat lain di Wi-Fi/LAN yang sama, gunakan konfigurasi berikut (sesuaikan IP dengan komputer yang menjalankan server):

```env
HOST=0.0.0.0
PORT=3501
APP_URL=http://192.168.1.16:3501
ALLOWED_ORIGINS=http://localhost:3501,http://127.0.0.1:3501
```

Restart `npm run dev`, lalu buka `http://192.168.1.16:3501`. `APP_URL` hanya boleh berisi **satu alamat** karena dipakai untuk tautan email dan callback pembayaran. Alamat tambahan untuk formulir/login dimasukkan ke `ALLOWED_ORIGINS`, dipisahkan koma. Server memeriksa daftar ini secara tepat, termasuk protokol dan port. Jika IP komputer berubah, perbarui `APP_URL` dan restart server. `0.0.0.0` adalah alamat bind, bukan alamat untuk dibuka di browser.

## Coba halaman pesanan berhasil tanpa Midtrans

Aktifkan simulasi lokal di `backend/.env`:

```env
PAYMENT_MODE=simulation
```

Restart server, muat ulang checkout, lalu klik **Buat Pesanan Simulasi**. Formulir tetap memvalidasi data pembeli; server menghitung harga dari katalog. Pesanan diberi nomor `SIM-…` dan status `simulated`, kemudian diarahkan ke halaman **Pesanan Berhasil!**. Pesanan tampil sebagai Simulasi pada panel admin, tidak dihitung sebagai penjualan lunas, dan tidak membuat transaksi Midtrans, mengirim email, atau menyediakan token unduhan. Mode ini ditolak saat `NODE_ENV=production`.

Untuk mengembalikan pembayaran normal, ubah menjadi `PAYMENT_MODE=midtrans`, isi kredensial Midtrans/SMTP yang benar, dan restart server.

## Buat admin

Tidak ada akun atau kata sandi bawaan dan tidak ada pendaftaran publik.

```sh
npm run admin:create
```

Masukkan email dan kata sandi minimal 12 karakter. Input kata sandi pada skrip interaktif terlihat di terminal; hindari perekaman layar. Skrip juga dapat menerima `ADMIN_EMAIL` dan `ADMIN_PASSWORD` dari environment/secret manager. Menjalankan kembali dengan email sama mengatur ulang kata sandi dan mencabut sesi lama.

Pada mode demo, akun yang dibuat atau direset lewat skrip langsung terbaca server yang sedang berjalan. Penyimpanan JSON membaca data terbaru dan memakai kunci antarproses agar perubahan tidak saling menimpa.

Login admin dibuka langsung melalui `/admin/login` pada alamat/port toko yang digunakan (contoh `http://192.168.1.16:5301/admin/login`). Tautan admin tidak ditampilkan pada header, menu mobile, atau footer toko.

Kelola produk, file digital, jadwal booth, FAQ, layanan, pengajuan layanan, pesanan, dan kontak. Admin utama dapat menambahkan pengelola lain. Semua data admin dan HTML panel dilindungi sesi server. Sesi idle 30 menit dan maksimal 8 jam; logout mencabut sesi.

## Konfigurasi MySQL dan integrasi

Salin `backend/.env.example` ke `backend/.env`, lalu isi nilai lokal milikmu. File `.env` tidak masuk version control.

1. Siapkan MySQL 8 dan akun MySQL yang berhak membuat database/tabel. Akun MySQL berbeda dari akun admin toko.
2. Isi `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, dan `DB_NAME` di `backend/.env`.
3. Jalankan `npm run db:init` untuk membuat database, 11 tabel, dan data katalog awal. Tidak ada tabel yang dihapus dan seed tidak menimpa record yang sudah ada. Jika akun aplikasi tidak berhak membuat database, gunakan akun setup yang berwenang:

   ```sh
   npm run db:init -- --user=root --ask-password
   ```

   Password diminta tanpa ditampilkan. Untuk MySQL Ubuntu yang memakai autentikasi Unix socket, jalankan file SQL sebagai administrator:

   ```sh
   sudo mysql < backend/database/create-database.sql
   ```

   File SQL membuat database `evarti_store_v2` dan 11 tabel tanpa data contoh. Selanjutnya jalankan `npm run db:init -- --skip-create-database` dengan akun aplikasi yang memiliki izin pada database tersebut untuk mengisi seed. Akun/user MySQL tidak dibuat otomatis oleh skrip; minta administrator MySQL menyiapkan user sesuai `DB_USER` dan hak aksesnya. Gunakan akun setup terpisah lewat `DB_SETUP_USER`/`DB_SETUP_PASSWORD` jika diperlukan. Lihat semua opsi dengan `npm run db:init -- --help`.

   Setelah inisialisasi berhasil, atur `DATA_DRIVER=mysql`, pastikan kredensial akun aplikasi benar, lalu restart server. Data dan akun admin demo tidak dipindahkan otomatis.
4. Jalankan `npm run admin:create` untuk database ini.
5. Isi `MIDTRANS_SERVER_KEY`, tentukan `MIDTRANS_PRODUCTION`, dan daftarkan webhook publik `https://domain-anda/api/payments/notification` pada Midtrans. Sandbox disarankan untuk verifikasi awal.
6. Isi SMTP dan `MAIL_FROM`. Opsional: isi `ADMIN_NOTIFICATION_EMAIL` untuk penerima pengajuan baru; jika kosong, sistem memakai email kontak toko atau admin utama. Atur SPF/DKIM/DMARC pada domain email. Uji pembayaran sandbox sampai email diterima dan unduhan berfungsi sebelum transaksi nyata.
7. Unggah **file produk asli** lewat admin, ubah data contoh, tarif, kompatibilitas, agenda, dan kontak resmi. Gambar serta copy awal adalah materi contoh dari referensi; belum merupakan katalog operasional.
8. Pada produksi, isi `NODE_ENV=production`, `APP_URL=https://…`, dan `SESSION_SECRET` acak minimal 32 karakter. Buat nilai acak dengan `openssl rand -hex 32`.

Produksi memerlukan MySQL, HTTPS, dan secret sesi valid. Checkout produksi menolak transaksi apabila file produk atau SMTP belum tersedia. Kredensial Midtrans, SMTP, domain, kontak, materi produk dan rincian operasional tidak tersedia dalam repository ini dan harus disediakan pengelola.

## Pengujian

```sh
npm run check
npm test
npx playwright install chromium
npm run test:e2e
```

Tes API dan browser membuat penyimpanan sementara sendiri dan tidak mengubah data demo/produksi. Playwright menjalankan alur katalog–keranjang–checkout, pengajuan layanan–konfirmasi admin, CRUD FAQ, booth/layanan, dan layout 375/768/1024/1440 px untuk proyek desktop/mobile. Tes pembayaran memakai webhook dengan signature uji lokal; pengujian live Midtrans/SMTP tetap memerlukan akun sandbox/SMTP.

Dengan server lokal berjalan, `node scripts/screenshot.js` menghasilkan screenshot QA di `tests/screenshots/`.

## Hosting VPS

Untuk VPS Debian dengan MariaDB, Nginx, dan PM2, ikuti [panduan hosting VPS](docs/hosting-vps.md).

Contoh ada pada `deploy/`. Jalankan **satu proses** aplikasi dan MySQL di localhost; Cloudflare Tunnel mengarah ke `http://localhost:3000`. Pada konfigurasi Tunnel, gunakan `HOST=127.0.0.1` agar aplikasi bind ke loopback. Aktifkan `TRUST_PROXY=true` hanya untuk tunnel/reverse proxy lokal yang dipercaya, agar Express mengenali HTTPS dan secure cookie. Pastikan origin tidak dapat diakses langsung dari internet. Tidak perlu membuka port MySQL atau Node ke publik.

Cadangkan database, file produk, dan secret dengan akses terbatas. Pembersihan sesi dan token unduhan yang kedaluwarsa berjalan saat startup dan tiap satu jam. Sediakan pemantauan uptime dan ruang disk.

## Dokumen

- [Acuan desain dan batas materi](docs/DESIGN.md)
- [Endpoint dan model data](docs/api.md)
- [PRD asli](PRD.md)

Hal yang masih perlu diselesaikan pengelola sebelum rilis: file dan foto produk final, logo vector/favicon resmi, jadwal booth aktual, kontak resmi, harga dan ketentuan layanan, kredensial pembayaran/email, serta domain/tunnel. Halaman kebijakan menyediakan rancangan operasional berdasarkan PRD untuk ditinjau pengelola sebelum penerbitan.

## MySQL: Access denied to database (1044)

Error `Access denied for user 'evarti'@'127.0.0.1' to database 'evarti_store_v2'` berarti akun bisa autentikasi MySQL tetapi tidak memiliki izin pada database tujuan. Misalnya, izin sebelumnya diberikan pada database `evarti`, sementara `.env` memakai `evarti_store_v2`.

Untuk konfigurasi akun/host tersebut, jalankan dari direktori proyek:

```sh
mysql -u root -p < backend/database/fix-permissions.sql
npm run db:init -- --skip-create-database
npm run admin:create
```

Perintah pertama meminta password **administrator MySQL**. File SQL menambahkan izin SELECT, INSERT, UPDATE, DELETE dan CREATE hanya ke `evarti_store_v2`, tanpa mengganti password atau menghapus data/izin lain. Akun `evarti@127.0.0.1` harus sudah tersedia. Jika `DB_USER`, `DB_HOST`, atau `DB_NAME` berbeda, sesuaikan target SQL sebelum menjalankannya.

