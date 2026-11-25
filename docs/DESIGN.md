# Evarti Store — acuan implementasi

Beranda menampilkan hero putih dengan kolase foto, hingga tiga preset pilihan, contoh testimoni, tautan ke koleksi dan layanan, contoh feed Instagram, serta footer ringkas untuk panduan dan kebijakan.

Referensi sebelumnya: kedua folder `design_destop_evarti_store` dan `design_mobile_evarti_store`, terutama `warm_atelier/DESIGN.md`. PRD menentukan perilaku bisnis jika copy mockup bertentangan.

- Logo: gunakan aset asli `evarti-logo.png` berwarna oranye pada header dan footer, tanpa filter hitam atau grayscale.
- Font: Newsreader untuk judul dan Plus Jakarta Sans untuk isi/UI. Font disimpan lokal.
- Warna: kertas `#FAF6ED`, oranye `#FF854F`, lavender `#C9BBE9`, sage `#B9CFAC`, tinta `#241D19`, rust fungsional `#A63B18`. Gaya publik ada di `frontend/assets/css/soul.css`; backoffice tetap memakai stylesheet sebelumnya.
- Hero beranda memiliki sembilan foto dalam kolase 3 × 3. Setiap foto membuka pratinjau dengan judul dan deskripsi. Dialog dapat ditutup dengan tombol tutup atau Escape.
- Contoh feed Instagram memakai empat foto lokal dan dialog foto yang sama dengan hero. Tautan Instagram tampil ketika alamat akun diatur di pengaturan toko.
- Pembagian warna mencakup header dan kartu produk putih, judul halaman katalog dan bagian booth krem `#F2EDDF`, pratinjau preset lavender, serta footer krem.
- Desktop menggunakan kontainer utama maksimal 1360 px. Header menempatkan logo Evarti di kiri serta tautan navigasi, keranjang, dan pencarian di kanan. Tautan halaman aktif bergaris bawah. Kolase hero ada di kiri dan teks di kanan. Produk tampil dalam tiga kolom.
- Mobile menampilkan ikon keranjang, pencarian, dan tombol menu di header. Navigasi bawah mencakup Beranda, Preset, Produk, Booth, dan Bantuan. Kolase hero tampil di atas teks. Preset pilihan tampil dalam daftar dengan foto di samping judul dan harga.
- Mockup memuat beberapa teks yang bertentangan dengan PRD (unduhan via WhatsApp, akun pembeli, deposit pasti). Implementasi mengikuti checkout tamu, pengiriman file hanya via email, dan konfirmasi manual layanan.
- Gambar dari HTML referensi diunduh dan dioptimalkan ke WebP. Peta sumber: `asset-sources.json`. Logo berasal dari aset Evarti di proyek lokal pendahulu `evarti-store/frontend/assets/images/evarti-logo-horizontal.png`. Favicon menggunakan aset `frontend/assets/brand/vaficon.svg` yang diperbarui pemilik.
- Data awal (nama, tarif, agenda, spesifikasi) adalah data contoh. Tidak mengklaim rating, statistik transaksi, sertifikasi, asuransi, deposit, atau kontak bisnis yang belum diberikan.
- Galeri preset dengan dua panel foto yang lengkap menampilkan slider Sebelum dan Sesudah dengan kedua foto dari Evarti. Bundel dapat menampilkan contoh dari seri di dalamnya. Pratinjau umum di katalog memakai simulasi CSS dari satu foto.

Audit UI menggunakan UI/UX Pro Max untuk fokus keyboard, label, ukuran target sentuh, pengurangan gerak, dan layout responsif. Rekomendasi gaya vibrant dari skill dipadukan dengan referensi pengguna; logo, font lokal, katalog, dan alur transaksi Evarti dipertahankan.

Preset Lightroom memiliki halaman katalog, pencarian, pilihan unggulan, dan filter Single Preset, Preset Pack, serta Special Bundle (`/preset-lightroom.html`). Detail preset impor memakai foto dari katalog Evarti di Lynk.id dan menampilkan isi paket atau ringkasan ulasan saat tersedia. Preset yang belum memiliki file lokal memakai tautan pembelian Lynk.id. Produk Digital tetap berisi panduan iPhone dan pengaturan digicam.

Evarti Goes To hanya melayani area Yogyakarta. Beranda, halaman booth, dan katalog API hanya menampilkan agenda Yogyakarta, termasuk agenda selesai. Pengelola hanya dapat menyimpan area layanan Yogyakarta. Agenda lama kota lain tetap tersimpan dan tidak ditampilkan; jadwal baru tidak dibuat tanpa informasi dari pemilik.

Yogyakarta adalah area layanan lokal Evarti Goes To. Penyampaian beranda dan halaman layanan menekankan kebutuhan acara/kegiatan lokal, kontak kurator, serta agenda layanan. Field internal `city` menyimpan label area Yogyakarta; lokasi dan jadwal kegiatan dikonfirmasi bersama kurator.
