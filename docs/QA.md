# Verifikasi lingkup terbaru — 16 November 2026

Fitur sewa kamera dibatalkan. Halaman katalog/detail/formulir/pelacakan, API publik, akses admin, unggah identitas, tarif booth terkait unit, seed, dan stylesheet khususnya telah dihapus. Data pada penyimpanan lama tidak dihapus. Catatan pengujian sebelum tanggal ini di bawah merupakan riwayat implementasi, termasuk fitur yang sekarang tidak lagi tersedia.

- `npm test`: 18 tes API lulus, mencakup penolakan seluruh endpoint/halaman lama dengan 404, penyaringan FAQ serta atribut booth lama, konfirmasi layanan, dan regresi produk digital/pembayaran/unduhan/sesi.
- `npm run check`: sintaks seluruh 14 file JavaScript valid. Skrip Python juga diperiksa secara statis.
- Dua definisi skema MySQL konsisten berisi 11 tabel. Tidak ada perintah DROP atau migrasi yang menghapus data pengguna; pengujian MySQL live tidak dijalankan pada perubahan ini.
- Pengujian browser: 8 skenario regresi katalog/checkout, CRUD FAQ/logout, booth/layanan, dan layout lulus; 2 skenario konfirmasi layanan oleh admin pada desktop/mobile juga lulus dalam pengujian terpisah.
- Browser smoke check desktop/mobile: galeri beranda hanya menaut ke produk digital; beranda, kontak, syarat, dan privasi tidak menawarkan sewa; tidak ada overflow horizontal atau exception JavaScript.

## Pemisahan katalog Preset Lightroom

Menu Preset Lightroom tersedia di navigasi desktop, menu seluler, navigasi bawah, dan footer. Katalog preset hanya menampilkan kategori Preset Lightroom; Produk Digital hanya menampilkan PDF/panduan iPhone dan pengaturan digicam. Beranda dan breadcrumb detail mengikuti pemisahan ini. Keduanya tetap memakai satu keranjang dan checkout.

- `npm run check`: 14 file JavaScript valid; skrip Python juga valid secara sintaksis.
- Playwright: 10/10 skenario lulus pada desktop dan mobile, termasuk menu preset, pencarian yang terpisah, urutan harga, breadcrumb, dan checkout dengan satu preset + satu panduan (total Rp114.000).
- Halaman preset dan halaman publik lain lolos pemeriksaan lebar 375, 768, 1024, dan 1440 px tanpa overflow atau exception JavaScript.
- Screenshot katalog preset desktop/mobile tersedia di `tests/screenshots/preset-lightroom-desktop.png` dan `tests/screenshots/preset-lightroom-mobile.png`.

## Pembagian warna hero dan area toko

Hero beranda tetap memakai gradasi oranye. Header, judul katalog, bagian booth, penutup, dan footer memakai krem; kartu produk putih netral dan pratinjau preset lavender. Oranye di area lainnya menjadi aksen kecil pada navigasi aktif, badge, dan ikon. Theme-color browser disamakan dengan header krem.

Pemeriksaan browser pada 6 halaman publik × 4 lebar (375, 390, 768, 1440 px) lolos tanpa overflow atau exception JavaScript. Warna header/footer, kartu produk, hero, serta pratinjau diverifikasi melalui computed styles dan screenshot. Kontras navigasi aktif 5,97:1 dan teks footer 6,01:1. Tidak ada perubahan alur transaksi pada penyesuaian warna ini.

## Evarti Goes To khusus Yogyakarta

Konten beranda, halaman booth, metadata, dan formulir admin mengikuti cakupan area Yogyakarta. Agenda lama kota lain disaring tanpa dihapus dari penyimpanan; seed hanya menyisakan agenda contoh Yogyakarta yang telah selesai. Tidak dibuat jadwal mendatang tanpa rincian dari pemilik.

- `npm test`: 18/18 lulus, termasuk filter agenda publik/admin, penolakan kota lain pada API, normalisasi Yogyakarta, dan data lama yang tetap tersimpan.
- Playwright alur booth/layanan pada desktop dan mobile: 2/2 lulus. Kondisi tanpa jadwal mendatang, agenda selesai Yogyakarta, modal detail, dan tautan peta berfungsi.
- Beranda dan halaman booth diperiksa pada 375, 768, 1024, dan 1440 px tanpa overflow atau exception JavaScript.

## Riwayat verifikasi sebelumnya

# Verifikasi implementasi — 11 November 2026

- `npm run check`: 14 file JavaScript valid secara sintaksis.
- `npm test`: 14 tes API lulus. Mencakup harga dari server, signature dan nominal webhook, idempotensi delivery, batas unduhan, validasi tanggal, sesi admin, larangan origin asing, enkripsi identitas, retensi 7 hari, serta metadata dan structured data produk.
- `npm run test:e2e`: 10 tes lulus pada proyek desktop dan mobile. Menguji katalog/keranjang/checkout, pengajuan sewa dan persetujuan admin, pelacakan, CRUD FAQ, logout, booth dan layanan.
- Setelah perbaikan terakhir (notifikasi admin, font WOFF2, target sentuh, metadata), regresi alur sewa dan layout desktop dijalankan ulang: 2/2 lulus.
- Layout diperiksa pada lebar 375, 768, 1024, dan 1440 px. Halaman yang diuji tidak memiliki overflow horizontal atau exception JavaScript.
- Browser smoke test detail produk pada 390 px: metadata spesifik, tidak ada error console/CSP, dan tidak ada overflow.
- MySQL 8 diuji dengan instance terisolasi: inisialisasi schema/seed, baca/tulis/perbarui/hapus konten, serta simpan/baca/hapus sesi. Instance uji sudah dihentikan; data toko lokal tetap memakai mode demo.
- Screenshot desktop/mobile tersimpan lokal di `tests/screenshots/` dan tidak masuk version control.
- Audit dependensi produksi: tidak ditemukan vulnerability oleh `npm audit --omit=dev` saat implementasi.

Batas verifikasi: belum menjalankan transaksi live atau sandbox terhadap akun Midtrans sungguhan, pengiriman SMTP sungguhan, pengiriman kamera, atau deployment Cloudflare Tunnel. Kredensial dan materi operasional belum tersedia. Alur pembayaran diuji dengan respons Snap dan signature webhook lokal, tanpa mengirim transaksi nyata.

## Perbaikan login mode demo

Sebelum perbaikan, server menyimpan snapshot JSON di memori. Pembuatan admin lewat proses CLI tidak terbaca server, lalu snapshot lama dapat menimpa akun saat audit login ditulis. Dua tes regresi berhasil mereproduksi masalah sebelum perubahan dan lulus setelahnya:

- Buat admin melalui skrip saat server tetap berjalan, login, reset kata sandi melalui skrip, cabut sesi lama, lalu login dengan kata sandi baru.
- Tulis data melalui server dan proses CLI bersamaan; seluruh record dari kedua proses tetap tersimpan.

Penyimpanan demo kini membaca file terbaru, mengunci operasi baca-ubah-tulis antarproses, dan mengganti file secara atomik. Jalur MySQL tetap menggunakan repository database yang sama. Akun yang sudah tertimpa sebelum perbaikan harus dibuat kembali.

## Skrip inisialisasi database MySQL

`scripts/init-db.js` dan `backend/database/create-database.sql` diuji pada MySQL 8 terisolasi:

- Database, 13 tabel, karakter utf8mb4, dan seed katalog berhasil dibuat.
- Inisialisasi CLI kedua mempertahankan harga produk yang sudah diubah dan tidak menggandakan seed.
- Opsi schema-only dan skip-create-database berhasil.
- File SQL mandiri berhasil dijalankan dua kali.
- Nama database tidak valid ditolak sebelum koneksi.

Tes integrasi tersedia pada `tests/database-setup.integration.js`, dengan `MYSQL_TEST_SOCKET` menuju instance uji terisolasi. Database sementara dibersihkan dan instance MySQL uji dihentikan. Konfigurasi toko tidak dialihkan otomatis dari demo ke MySQL.

## Perbaikan izin MySQL 1044

`backend/database/fix-permissions.sql` diuji di MySQL 8 terisolasi dengan akun `evarti@127.0.0.1` yang awalnya hanya mendapat izin ke database `evarti`. Akses ke `evarti_store_v2` menghasilkan error 1044 yang sama dengan laporan pengguna. Setelah SQL perbaikan dijalankan, koneksi aplikasi, inisialisasi tabel/seed, dan pembuatan admin berhasil. SQL dapat dijalankan dua kali; password dan izin database lama tetap berlaku. Penerapan pada MySQL pengguna membutuhkan autentikasi administrator MySQL; password root tidak tersedia dalam sesi ini.

## Akses melalui IP LAN

Server menggunakan `HOST` yang dapat dikonfigurasi. Konfigurasi lokal disesuaikan ke `0.0.0.0:3501`; APP_URL berisi satu alamat IP, sedangkan localhost/loopback tercantum dalam ALLOWED_ORIGINS. Respons health berhasil melalui IP LAN dan localhost. Browser berhasil membuka beranda melalui IP tanpa exception JavaScript, dan permintaan formulir dari origin LAN lolos ke validasi input.

`npm test`: 15/15 lulus, termasuk origin LAN yang diizinkan dan penolakan port yang tidak terdaftar. Regresi admin CRUD/logout pada desktop dan mobile: 2/2 lulus, dengan randomUUID sengaja dinonaktifkan untuk memverifikasi generator ID pada HTTP LAN.

## Simulasi checkout tanpa Midtrans

Mode lokal `PAYMENT_MODE=simulation` berhasil diuji dengan database MySQL melalui browser: checkout, halaman Pesanan Berhasil, rincian produk/total, refresh halaman, pengosongan keranjang, dan layout desktop/mobile. Pesanan memakai awalan SIM dan status simulated; tidak ada panggilan pembayaran, email, atau token unduhan. Transaksi simulasi tidak dihitung sebagai pesanan lunas.

`npm test`: 18/18 lulus, termasuk pembatasan simulasi ke pengembangan, harga dari server, tidak adanya delivery, penolakan flag simulasi dari request, dan penolakan webhook pada pesanan simulasi. Regresi checkout normal pada desktop/mobile: 2/2 lulus. Screenshot tersedia lokal di `tests/screenshots/simulation-success-desktop.png` dan `simulation-success-mobile.png`.
