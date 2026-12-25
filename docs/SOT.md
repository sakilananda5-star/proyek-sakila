# Source of Truth (SOT)

**Proyek:** Sistem Informasi Manajemen Persediaan Barang Kerudung Berbasis Web dengan Notifikasi Peringatan Restock Menggunakan Framework Laravel dan Metode Agile Scrum pada Toko Hijab Sakila Kabupaten Bogor  
**Versi:** 0.2.0 · **Status:** frontend Express disetujui; backend Laravel Phase 1 disetujui
**Sumber kebenaran:** dokumen ini menjadi acuan ruang lingkup, istilah domain, dan batasan produk.

## 1. Tujuan
Membantu Toko Hijab Sakila mencatat persediaan kerudung per varian, memantau mutasi stok, mendeteksi stok rendah, dan menyiapkan rekomendasi restock serta laporan operasional. Baseline React-Vite dimulai sebagai prototype data dummy; setelah persetujuan Sprint 5, modul yang tersedia kini memakai API Express `sot_backend`. Persetujuan backend Laravel Phase 1 tetap merupakan fase terpisah dan tidak diubah oleh integrasi frontend ini.

## 2. Pengguna dan hak akses target
- **Owner:** akses penuh; melihat dashboard dan laporan, mengelola master produk dan pemasok, mengatur safety stock, serta menyetujui atau membatalkan restock dan penyesuaian stock opname.
- **Admin/Staf Gudang:** login dan mengelola profil sendiri; perubahan password belum didukung endpoint. Melihat dan menambah produk tanpa mengedit atau menghapus permanen; mencatat barang masuk/keluar; melakukan pemeriksaan fisik dan mengirim hasil stock opname untuk persetujuan Owner; melihat produk yang stoknya menipis dan melaporkannya kepada Owner; melihat rekap harian mutasi yang dicatatnya.
- Role dan identitas sesi frontend berasal dari autentikasi API; backend tetap menjadi otoritas pembatasan akses.

## 3. Modul dalam ruang lingkup
1. Dashboard ringkasan inventaris dan alert.
2. Data master produk/varian, kategori, pemasok, SKU/barcode, harga, dan batas minimum.
3. Barang masuk: jumlah, pemasok, referensi faktur/surat jalan, waktu, petugas.
4. Barang keluar: penjualan/retur cacat, jumlah, alasan/referensi, waktu, petugas.
5. Stock opname: stok sistem, hitung fisik, selisih, alasan, dan log adjustment.
6. Peringatan restock: status stok rendah, rekomendasi kuantitas, pemasok, prioritas, dan status pengajuan.
7. Mutasi stok kronologis.
8. Laporan stok, mutasi, dan kebutuhan restock; API saat ini menyediakan JSON, sedangkan PDF/XLSX merupakan target pengembangan.
9. Pengguna dan peran.

## 4. Aturan domain
- Satu **varian** adalah kombinasi produk/model, bahan, warna atau motif, dan ukuran yang dapat dilacak terpisah.
- Setiap varian mempunyai SKU unik. Barcode menjadi representasi identifikasi SKU; pemindaian fisik nyata berada di tahap integrasi berikutnya.
- `stock_on_hand` tidak boleh negatif.
- `safety_stock` disimpan per varian dan bernilai nol atau lebih.
- Alert stok rendah aktif saat `stock_on_hand <= safety_stock`. Alert harus dihitung kembali setelah transaksi keluar atau adjustment; perubahan safety stock juga mengevaluasi ulang alert.
- Barang masuk menambah stok setelah transaksi dikonfirmasi; barang keluar mengurangi stok setelah validasi ketersediaan.
- Stock opname mencatat stok sistem, stok fisik, selisih, alasan, petugas, dan waktu. Penyesuaian harus terlacak, tidak menghapus sejarah.
- Rekomendasi jumlah restock pada prototype memakai estimasi sederhana `max(2 × safety_stock − stock_on_hand, safety_stock)`. Rumus final perlu divalidasi dengan owner sebelum backend.
- Database backend Phase 1: MySQL 8+ dengan InnoDB dan `utf8mb4`.
- Laravel Phase 1 memakai bearer token Sanctum. Express API yang dipakai integrasi frontend saat ini memakai bearer JWT; frontend tidak mengirim identitas aktor sebagai sumber otorisasi.
- Laporan harian menggunakan tanggal kalender `Asia/Jakarta`.
- Pemasok varian bersifat opsional; pemasok aktual dicatat pada transaksi/pengajuan jika relevan.
- Admin/Staf Gudang dapat mengonfirmasi transaksi barang masuk/keluar. Approval stock opname dan restock hanya untuk Owner.
- Data dummy hanya berlaku untuk fixture/demo yang belum terhubung; modul terintegrasi tidak boleh memakai fallback dummy saat API gagal.

## 5. Entitas konseptual
- `users`: nama, email, password hash, role, status.
- `categories`: nama kategori, deskripsi, status.
- `suppliers`: nama, kontak, email, alamat, status.
- `products`: nama produk, kategori, deskripsi.
- `product_variants`: product_id, SKU, barcode, bahan, model, warna/motif, ukuran, harga, safety_stock, status.
- `stock_transactions`: jenis, referensi, supplier bila relevan, status, petugas, waktu, catatan.
- `stock_transaction_items`: transaksi, varian, kuantitas, harga bila diperlukan.
- `stock_opnames`: waktu, petugas, status, catatan.
- `stock_opname_items`: varian, stok sistem, stok fisik, selisih, alasan.
- `restock_requests`: varian, jumlah rekomendasi, supplier, status persetujuan, approver, waktu.
- `notifications`: varian, kanal, pesan, status kirim, waktu.

Skema ini konseptual, bukan migrasi database yang sudah disetujui.

## 6. Status inti yang disarankan
- Transaksi stok: `draft`, `confirmed`, `cancelled`.
- Restock: `suggested`, `pending_approval`, `approved`, `ordered`, `received`, `rejected`.
- Notifikasi: `pending`, `sent`, `failed`, `read`.
- Status alert dihitung dari stok dan safety stock; hindari menyimpan status turunan jika bisa dihitung konsisten.

## 7. Kanal notifikasi
- In-app: wajib pada rancangan.
- Email dan WhatsApp Gateway: target integrasi setelah pemilihan penyedia, konfigurasi kredensial, persetujuan owner, dan mekanisme retry disepakati. Jangan mengirim pesan nyata dari prototype.

## 8. Kebutuhan laporan
- Stok saat ini per SKU/varian dan status safety stock.
- Mutasi stok berdasarkan periode, jenis transaksi, varian, dan petugas.
- Daftar kebutuhan restock, rekomendasi kuantitas, supplier, dan status persetujuan.
- Periode target: harian, mingguan, bulanan. Laporan tersedia sebagai JSON; PDF/XLSX belum disediakan backend. CSV frontend dibuat dari data API yang telah dimuat.

## 9. Batasan tahap ini
**Backend Phase 1 yang disetujui:** fondasi Laravel API pada folder `backend/`, konfigurasi MySQL dari environment, autentikasi bearer Sanctum, role Owner/Admin, migrasi akun/token, endpoint health dan akun, serta tes dasar. Tidak memakai database produksi dan tidak menyimpan secret di repository.

**Tetap di luar Phase 1:** endpoint transaksi/master data/restock/opname, policy tiap modul selain akses akun, barcode hardware, integrasi gateway WhatsApp/email, scheduler, data produksi, ekspor PDF/XLSX nyata, deployment, dan fitur di luar konsep.

### Persetujuan integrasi frontend
Atas persetujuan pengguna, frontend kini diintegrasikan dengan backend Express `sot_backend` melalui `VITE_API_URL`. Integrasi ini menggantikan data dummy untuk autentikasi, produk/varian, pemasok, transaksi stok, opname, restock, mutasi, notifikasi, pengaturan, dashboard, dan laporan JSON yang endpoint-nya tersedia. Perubahan ini hanya mencakup frontend; backend Laravel Phase 1 di atas tidak diubah. PDF/XLSX, perubahan password, dan gateway email/WhatsApp belum memiliki endpoint. Endpoint administrasi akun tersedia, tetapi UI pengelolaan akun belum dibuat.

## 10. Kriteria penerimaan prototype
- Aplikasi bisa dijalankan melalui `npm install` dan `npm run dev`.
- Semua modul dalam ruang lingkup dapat dibuka dari navigasi.
- Tampilan konsisten dengan UI guideline dan responsif di desktop/mobile.
- Modul terhubung menampilkan data backend dan state loading/error; fitur yang belum memiliki endpoint ditandai jelas.
- Aksi transaksi hanya dinyatakan berhasil setelah backend mengonfirmasi responsnya.
- Penambahan fitur baru di luar ruang lingkup harus melalui persetujuan eksplisit sebelum implementasi.

## 11. Keputusan yang masih perlu disahkan
1. Apakah stok kritis memakai `<= safety_stock` (rekomendasi baseline) atau `< safety_stock`.
2. Rumus final rekomendasi jumlah restock dan apakah perlu mempertimbangkan lead time/penjualan.
3. Aturan pembatalan/koreksi transaksi terkonfirmasi, revisi/penolakan stock opname, serta penerimaan PO.
4. Aturan jumlah akun Owner, reset password, dan masa berlaku/rotasi bearer token.
5. Provider WhatsApp/email dan batas biaya pengiriman.
6. Kebutuhan barcode: cetak label, scan kamera, atau scanner eksternal.
7. Format dan kolom final laporan PDF/XLSX.
