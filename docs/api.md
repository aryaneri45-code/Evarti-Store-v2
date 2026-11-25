# API

Seluruh API satu origin, JSON kecuali unggahan multipart. Mutasi browser wajib memiliki header Origin sesuai `APP_URL`. Error: `{ "error": "pesan" }`.

| Endpoint | Fungsi |
| --- | --- |
| GET `/api/health` | Status server dan driver data |
| GET `/api/catalog` | Produk aktif, booth, layanan, FAQ, kontak |
| POST `/api/orders` | Checkout tamu; item dan harga diambil ulang dari server; mengembalikan URL Snap |
| GET `/api/orders/:id?token=…` | Status dengan token akses acak |
| POST `/api/payments/notification` | Webhook Midtrans, signature SHA-512 dan nominal diverifikasi |
| POST `/api/downloads/resend` | Email dan orderId; respons generik untuk mencegah enumerasi |
| GET `/api/downloads/:token` | Unduhan privat pesanan lunas, 48 jam dan maksimal 3 kali |
| POST `/api/service-requests` | Pengajuan layanan, konfirmasi manual |
| POST `/api/admin/login` | Email dan password; sesi cookie |
| GET `/api/admin/session` | Profil sesi aktif |
| POST `/api/admin/logout` | Hapus sesi server |
| POST `/api/admin/password` | currentPassword dan newPassword; cabut sesi lama |
| GET `/api/admin/data/:table` | Modul admin; tidak mengembalikan hash sandi/token pelacakan |
| PUT `/api/admin/data/:table/:id` | Simpan konten yang sudah divalidasi |
| DELETE `/api/admin/data/:table/:id` | Hapus konten / nonaktifkan produk |
| POST `/api/admin/images` | Unggah pratinjau JPG/PNG/WebP maksimal 5 MB |
| POST `/api/admin/products/:id/file` | File produk privat PDF/ZIP/DNG/XMP maksimal 25 MB |
| PATCH `/api/admin/requests/:table/:id` | Konfirmasi layanan: status, total, ongkir, catatan, instruksi pembayaran |
| POST `/api/admin/orders/:id/resend` | Kirim ulang email pesanan lunas |
| POST `/api/admin/admins` | Tambah admin, khusus owner |


Midtrans memakai REST Snap langsung dengan `fetch` Node.js. Dokumentasi: [Snap](https://docs.midtrans.com/docs/snap-advanced-feature), [verifikasi notifikasi](https://docs.midtrans.com/docs/https-notification-webhooks). Webhook bersifat idempoten dalam satu proses dan pengiriman gagal dapat diulang admin. SMTP development menulis outbox privat; produksi tidak mengklaim email terkirim sebelum SMTP berhasil.

Database MySQL memakai tabel per modul dengan `id`, payload `data JSON`, serta timestamp. Skema aplikasi divalidasi Zod. Sesi disimpan di tabel terpisah. Jalankan satu proses aplikasi (PM2 fork mode) karena serialisasi webhook, token, dan konfirmasi layanan menggunakan kunci dalam proses. Untuk horizontal scaling diperlukan transaksi/row-lock database dan antrean email terdistribusi.

Fitur sewa kamera sudah dihapus. URL halaman dan endpoint lama mengembalikan 404; modul kamera dan pengajuan sewa tidak dapat diakses melalui API admin. Database baru berisi 11 tabel. Tabel/data lama tidak dihapus saat inisialisasi ulang. FAQ lama kategori sewa dan atribut tarif/kamera booth tidak dikirim ke katalog publik atau panel admin.

Evarti Goes To hanya melayani area Yogyakarta. `booth_events.city` wajib Yogyakarta (spasi dan kapitalisasi dinormalisasi). Katalog publik dan API daftar agenda admin menyaring agenda kota lain, tanpa menghapus record lama.

Saat `EVARTI_GOES_TO_ENABLED` belum bernilai `true`, katalog publik mengembalikan `evartiGoesToEnabled: false` dan `booth_events: []`. API agenda admin tetap tersedia.
