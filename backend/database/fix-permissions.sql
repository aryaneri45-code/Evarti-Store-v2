-- Jalankan dengan akun administrator MySQL dari folder proyek:
-- mysql -u root -p < backend/database/fix-permissions.sql
-- Target mengikuti konfigurasi aplikasi yang diperiksa: evarti_store_v2,
-- akun evarti@127.0.0.1. Akun ini sudah ada dan dapat login ke MySQL.
-- Script tidak mengubah password, menghapus data, atau mencabut izin lain.

CREATE DATABASE IF NOT EXISTS `evarti_store_v2`
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

GRANT SELECT, INSERT, UPDATE, DELETE, CREATE
  ON `evarti_store_v2`.*
  TO 'evarti'@'127.0.0.1';
