# Hosting Evarti Store di VPS dengan Nginx dan PM2

Panduan ini memakai satu VPS Debian dengan akun `skywings`, MariaDB 10.11, dan domain yang mengarah langsung ke VPS. Ganti `IP_VPS` dan `toko.example.com` dengan IP publik dan domain toko. Nginx melayani HTTPS dan meneruskan frontend serta API ke satu proses Node.js di `127.0.0.1:3000`. PM2 menjaga proses aplikasi tetap berjalan.

## 1. Siapkan DNS dan paket VPS

Buat record DNS `A` untuk domain toko yang mengarah ke IPv4 publik VPS. Tambahkan `AAAA` jika VPS melayani IPv6. Izinkan TCP 80 dan 443 di firewall VPS dan panel provider, serta pertahankan akses SSH yang sudah dipakai. Port 3000 dan 3306 cukup untuk koneksi lokal. Let's Encrypt memvalidasi domain lewat port 80. [Validasi HTTP-01](https://letsencrypt.org/docs/challenge-types/#http-01-challenge)

Masuk lewat SSH sebagai `skywings`, lalu jalankan perintah ini di VPS.

```sh
sudo apt update
sudo apt install nginx certbot python3-certbot-nginx curl ca-certificates git openssl rsync nano
sudo systemctl enable --now nginx
sudo systemctl enable --now mariadb
sudo mariadb -e 'SELECT VERSION()'
```

Jika unit `mariadb` belum tersedia, jalankan `sudo apt install mariadb-server`, lalu aktifkan layanannya dan ulangi pemeriksaan versi. [Paket Certbot Nginx untuk Debian](https://packages.debian.org/bookworm/python3-certbot-nginx)

Proyek membutuhkan Node.js 22 atau lebih baru. Berikut pemasangan Node.js 24 LTS dan PM2 untuk akun `skywings`. Jika akun ini sudah punya `nvm`, mulai dari `nvm install 24`. [Instalasi nvm](https://github.com/nvm-sh/nvm#installing-and-updating) · [Versi Node.js](https://nodejs.org/en/about/previous-releases) · [Instalasi PM2](https://pm2.keymetrics.io/docs/usage/quick-start/)

```sh
nvm_installer=$(mktemp)
curl -fsSL https://raw.githubusercontent.com/nvm-sh/nvm/v0.41.0/install.sh -o "$nvm_installer" && bash "$nvm_installer"
rm "$nvm_installer"
export NVM_DIR="${NVM_DIR:-${XDG_CONFIG_HOME:+$XDG_CONFIG_HOME/nvm}}"
export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
. "$NVM_DIR/nvm.sh"
nvm install 24
nvm alias default 24
node --version
npm install -g pm2
```

## 2. Salin proyek ke VPS

Dari direktori `evarti-store-v2` di komputer lokal, salin kode dan aset proyek. Dependensi dipasang ulang di VPS. Kredensial lokal dan data pengembangan dikecualikan dari salinan.

```sh
ssh skywings@IP_VPS 'mkdir -p ~/evarti-store-v2'
rsync -az \
  --exclude='.git/' --exclude='node_modules/' --exclude='.env' \
  --exclude='/backend/storage/' --exclude='/test-results/' \
  --exclude='/playwright-report/' --exclude='/tests/screenshots/' \
  ./ skywings@IP_VPS:~/evarti-store-v2/
```

Kembali ke sesi SSH di VPS dan pasang dependensi produksi. Express sudah melayani frontend dari folder `frontend/`.

```sh
cd ~/evarti-store-v2
npm ci --omit=dev
```

## 3. Siapkan database dan konfigurasi produksi

Jalankan `openssl rand -hex 32` dua kali. Gunakan hasil pertama sebagai password database dan hasil kedua sebagai `SESSION_SECRET`. Buka konsol dengan `sudo env MYSQL_HISTFILE=/dev/null mariadb` dan jalankan SQL berikut setelah mengganti `GANTI_PASSWORD_DB`.

```sql
CREATE DATABASE IF NOT EXISTS evarti_store_v2
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'evarti'@'127.0.0.1' IDENTIFIED BY 'GANTI_PASSWORD_DB';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE
  ON evarti_store_v2.* TO 'evarti'@'127.0.0.1';
EXIT;
```

Jika akun `'evarti'@'127.0.0.1'` sudah ada, gunakan password akun itu di `.env`. `CREATE USER IF NOT EXISTS` mempertahankan password akun yang ada.

Dari direktori proyek, buat penyimpanan persisten dan buka konfigurasi aplikasi.

```sh
install -d -m 700 "$HOME/evarti-data"
test -e backend/.env || install -m 600 backend/.env.example backend/.env
chmod 600 backend/.env
nano backend/.env
```

Sesuaikan nilai berikut di `backend/.env`. Gunakan alamat HTTPS domain toko tanpa `/` di akhir. `TRUST_PROXY=true` membuat Express mengenali HTTPS dari Nginx untuk cookie sesi admin. [Konfigurasi aplikasi](../backend/src/config.js) · [Pengaturan proxy dan sesi Express](../backend/src/app.js#L27)

```dotenv
NODE_ENV=production
HOST=127.0.0.1
PORT=3000
APP_URL=https://toko.example.com
ALLOWED_ORIGINS=
TRUST_PROXY=true

DATA_DRIVER=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=evarti
DB_PASSWORD=GANTI_PASSWORD_DB
DB_NAME=evarti_store_v2

SESSION_SECRET=GANTI_DENGAN_SECRET_ACAK
STORAGE_PATH=/home/skywings/evarti-data
PAYMENT_MODE=midtrans
```

Untuk instalasi baru, inisialisasi tabel dan buat akun admin. Skrip inisialisasi mempertahankan record yang sudah ada. Jalankan perintah pembuatan admin sekali untuk akun baru, karena email yang sama akan mereset password dan mencabut sesi lama. [Inisialisasi MySQL dan akun admin](../README.md#konfigurasi-mysql-dan-integrasi)

```sh
npm run db:init -- --skip-create-database
npm run admin:create
```

Jika memindahkan toko yang sudah berisi data, pulihkan dump database dan salin isi penyimpanan lama ke `STORAGE_PATH` sebelum menjalankan aplikasi di VPS. Database berisi katalog, pesanan, dan akun admin. File unggahan produk dan gambar ada di penyimpanan aplikasi. Untuk toko yang memakai mode demo JSON, `db:init` mengisi data awal dan data demo memerlukan migrasi tersendiri. [Penyimpanan demo dan setup database](../README.md#konfigurasi-mysql-dan-integrasi)

## 4. Jalankan aplikasi melalui PM2

Jalankan dari direktori proyek sebagai `skywings`. Konfigurasi proyek sudah mengatur satu proses produksi bernama `evarti-store`. [Konfigurasi PM2 proyek](../deploy/ecosystem.config.cjs)

```sh
pm2 start deploy/ecosystem.config.cjs
pm2 status
curl -fsS http://127.0.0.1:3000/api/health
```

Endpoint seharusnya mengembalikan `{"status":"ok","driver":"mysql","mode":"production"}`. Agar aplikasi otomatis berjalan setelah reboot, jalankan `pm2 startup systemd` sebagai `skywings`, salin dan jalankan perintah `sudo` yang ditampilkan PM2, lalu simpan daftar proses. [Startup PM2](https://pm2.keymetrics.io/docs/usage/startup/)

```sh
pm2 save
sudo systemctl is-enabled pm2-skywings
```

Supaya PM2 menunggu MariaDB saat VPS dinyalakan, jalankan `sudo systemctl edit pm2-skywings` dan tambahkan konfigurasi berikut. [Urutan startup systemd untuk PM2](https://pm2.keymetrics.io/docs/usage/startup/)

```ini
[Unit]
Wants=mariadb.service
After=mariadb.service
```

## 5. Pasang reverse proxy Nginx dan HTTPS

Buat `/etc/nginx/sites-available/evarti-store` dengan `sudo nano /etc/nginx/sites-available/evarti-store`. Ganti `toko.example.com` dengan domain di `APP_URL`. Batas proxy `30m` memberi ruang untuk unggahan file produk 25 MiB beserta metadata HTTP multipart. Konfigurasi ini meneruskan semua rute ke Express dan mengisi header proxy dari koneksi yang diterima Nginx. [Header proxy Nginx](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_set_header) · [Batas ukuran body Nginx](https://nginx.org/en/docs/http/ngx_http_core_module.html#client_max_body_size) · [Batas unggahan proyek](../backend/src/app.js#L591)

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name toko.example.com;

    client_max_body_size 30m;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

Aktifkan site, lalu terbitkan sertifikat setelah domain mengarah ke VPS. Certbot menambahkan konfigurasi TLS dan mengalihkan HTTP ke HTTPS. [Plugin Nginx Certbot](https://eff-certbot.readthedocs.io/en/stable/using.html#nginx)

```sh
sudo ln -s /etc/nginx/sites-available/evarti-store /etc/nginx/sites-enabled/evarti-store
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx --redirect -d toko.example.com
sudo certbot renew --dry-run
```

## 6. Verifikasi dan kelola deployment

```sh
curl -I http://toko.example.com/
curl -fsS https://toko.example.com/api/health
curl -fsS -o /dev/null -w '%{http_code}\n' https://toko.example.com/api/catalog
```

HTTP seharusnya mengarah ke HTTPS, health menampilkan `production` dan `mysql`, dan katalog mengembalikan `200`. Buka `https://toko.example.com/admin/login` dan pastikan login berhasil serta panel admin terbuka.

Untuk mengaktifkan checkout, isi kredensial Midtrans dan SMTP di `.env`, unggah file produk yang dijual lewat checkout internal, dan daftarkan `https://toko.example.com/api/payments/notification` di Midtrans. Mulai dengan kunci sandbox dan `MIDTRANS_PRODUCTION=false`. Uji pembayaran, email, dan unduhan sebelum memakai kunci produksi dan mengatur `MIDTRANS_PRODUCTION=true`. Restart PM2 setelah mengubah `.env`. [Konfigurasi pembayaran dan email proyek](../README.md#konfigurasi-mysql-dan-integrasi)

Untuk pembaruan kode, ulangi salinan proyek, lalu jalankan perintah ini di VPS. Jalankan `db:init` lagi bila rilis menambah tabel. Cadangkan database, `STORAGE_PATH`, dan `backend/.env` sebelum pembaruan produksi. [Skrip backup database](../scripts/backup-db.sh)

```sh
cd ~/evarti-store-v2
npm ci --omit=dev
pm2 restart evarti-store
curl -fsS https://toko.example.com/api/health
```

| Gejala | Pemeriksaan |
| --- | --- |
| Nginx mengembalikan `502` | Jalankan `pm2 logs evarti-store --lines 50 --nostream` dan cek health di `127.0.0.1:3000`. Pastikan port Nginx cocok dengan `PORT`. |
| Log memuat `Access denied` dari MariaDB | Jalankan `mariadb -h 127.0.0.1 -u evarti -p evarti_store_v2`. Periksa password dan izin pada database ini. |
| Login gagal atau sesi langsung hilang | Buka domain HTTPS yang sama dengan `APP_URL`. Periksa `TRUST_PROXY=true` dan `X-Forwarded-Proto` di Nginx. |
| Sertifikat gagal terbit | Periksa record `A` dan `AAAA`, port 80, dan hasil `sudo nginx -t`. |
