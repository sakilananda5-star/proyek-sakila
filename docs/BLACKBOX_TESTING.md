# Skenario Pengujian Black Box — Prototype Toko Hijab Sakila

Dokumen ini berisi skenario pengujian *Black Box* untuk memvalidasi fungsionalitas antarmuka pengguna (UI) dan alur bisnis pada prototype frontend **Sistem Informasi Manajemen Persediaan Barang Kerudung Toko Hijab Sakila Kab. Bogor**.

> **Catatan Ruang Lingkup:** Pengujian dilakukan pada prototype frontend (React + Vite) dengan penyimpanan data *in-memory* (data dummy). Tidak mencakup pengujian backend Laravel, database, atau integrasi gateway eksternal nyata.

---

## 1. Autentikasi Pemilik (Login Page)

| ID | Skenario Uji | Input / Aksi | Hasil yang Diharapkan | Status |
| :--- | :--- | :--- | :--- | :--- |
| **BB-01** | Tampilan awal halaman login | Buka `http://localhost:5173/` | Kolom email dan kata sandi tampil kosong (tanpa *pre-fill*), background menampilkan dua sisi (gambar kerudung di kiri, model berhijab di kanan) dengan kartu login terpusat. | ⬜ |
| **BB-02** | Login dengan email tidak terdaftar | Email: `salah@email.id`, Sandi: `sakila2026`, klik **Masuk ke Sistem** | Muncul pesan error inline `"Email akun pemilik tidak terdaftar"` dan notifikasi toast; pengguna tetap di halaman login. | ⬜ |
| **BB-03** | Login dengan kata sandi salah | Email: `sakila@hijabsakila.id`, Sandi: `wrong123`, klik **Masuk ke Sistem** | Muncul pesan error inline merah `"password tidak sesuai"`, input sandi berbingkai merah; pengguna tetap di halaman login. | ⬜ |
| **BB-04** | Login dengan kredensial benar | Email: `sakila@hijabsakila.id`, Sandi: `sakila2026`, klik **Masuk ke Sistem** | Muncul pesan sukses hijau `"password sesuai"`, lalu pengguna diarahkan ke halaman **Dashboard**. | ⬜ |
| **BB-05** | Toggle lihat/sembunyikan kata sandi | Klik ikon mata pada kolom kata sandi | Tipe input berubah antara `password` dan `text`. | ⬜ |

---

## 2. Dashboard & Navigasi Utama

| ID | Skenario Uji | Input / Aksi | Hasil yang Diharapkan | Status |
| :--- | :--- | :--- | :--- | :--- |
| **BB-06** | Ringkasan KPI Dashboard | Masuk ke halaman **Dashboard** | Menampilkan ringkasan total stok, jumlah SKU aktif, jumlah produk stok menipis, nilai inventaris, grafik pergerakan stok, dan daftar produk stok rendah. | ⬜ |
| **BB-07** | Pintasan keyboard pencarian | Tekan `Ctrl+K` (atau `Cmd+K`) | Fokus kursor langsung berpindah ke kolom pencarian di header. | ⬜ |
| **BB-08** | Navigasi antar menu | Klik seluruh item menu di sidebar (`Dashboard`, `Produk & Varian`, `Barang Masuk`, `Barang Keluar`, `Stock Opname`, `Peringatan Restock`, `Pemasok`, `Mutasi Stok`, `Laporan`, `Akun Owner`) | Setiap halaman terbuka tanpa error, judul halaman dan konten sesuai dengan menu yang dipilih. | ⬜ |
| **BB-09** | Responsivitas mobile | Ubah ukuran viewport ke mobile (`<= 768px`) dan buka drawer menu | Tombol hamburger muncul, sidebar tampil sebagai drawer yang dapat dibuka/tutup, tabel dan kartu tetap terbaca. | ⬜ |

---

## 3. Master Data Produk & Varian

| ID | Skenario Uji | Input / Aksi | Hasil yang Diharapkan | Status |
| :--- | :--- | :--- | :--- | :--- |
| **BB-10** | Pencarian dan filter produk | Ketik nama/SKU/warna di pencarian, pilih filter stok (`Stok menipis` / `Stok aman`) atau kategori | Daftar produk tersaring secara *real-time* sesuai kriteria. | ⬜ |
| **BB-11** | Reset filter & empty state | Masukkan kata kunci yang tidak cocok dengan produk mana pun | Tampil *empty state* yang informatif beserta tombol untuk mereset filter. | ⬜ |
| **BB-12** | Tambah produk baru (in-memory) | Klik **Tambah produk**, isi form produk/varian baru, lalu simpan | Produk baru muncul di daftar selama sesi aktif dan notifikasi toast konfirmasi tampil. | ⬜ |
| **BB-13** | Lihat detail produk | Klik detail pada salah satu varian produk | Modal detail menampilkan SKU, bahan, model, warna, ukuran, stok, safety stock, harga, dan pemasok utama. | ⬜ |

---

## 4. Transaksi Inventaris (Barang Masuk, Keluar, Stock Opname, Mutasi)

| ID | Skenario Uji | Input / Aksi | Hasil yang Diharapkan | Status |
| :--- | :--- | :--- | :--- | :--- |
| **BB-14** | Catat Barang Masuk | Pilih varian, masukkan jumlah > 0 dan nomor faktur, simpan | Stok varian bertambah sesuai jumlah masuk dan tercatat di riwayat **Mutasi Stok**. | ⬜ |
| **BB-15** | Validasi Barang Keluar melebihi stok | Pilih varian, masukkan jumlah keluar lebih besar dari stok tersedia | Sistem menolak transaksi dan menampilkan peringatan agar stok tidak menjadi negatif. | ⬜ |
| **BB-16** | Catat Barang Keluar valid | Pilih varian, masukkan jumlah keluar `<= stock_on_hand`, simpan | Stok berkurang, tercatat di **Mutasi Stok**, dan alert restock diperbarui jika stok menjadi `<= safety_stock`. | ⬜ |
| **BB-17** | Stock Opname | Pilih varian, masukkan hasil hitung fisik berbeda dari stok sistem, isi alasan | Selisih dihitung otomatis, stok diperbarui setelah konfirmasi, dan tercatat di riwayat **Mutasi Stok** sebagai `Stock opname`. | ⬜ |

---

## 5. Peringatan Restock, Pemasok, Laporan & Akun Owner

| ID | Skenario Uji | Input / Aksi | Hasil yang Diharapkan | Status |
| :--- | :--- | :--- | :--- | :--- |
| **BB-18** | Konsistensi Peringatan Restock | Buka **Peringatan Restock** | Hanya menampilkan varian dengan `stock <= safety_stock`, lengkap dengan rekomendasi pesan `max(2 × min − stock, min)`. | ⬜ |
| **BB-19** | Alur pengajuan restock | Klik aksi persetujuan/PO atau batalkan restock pada item kritis | Status pengajuan berubah (simulasi *in-memory* demo) dan jumlah badge notifikasi menyesuaikan. | ⬜ |
| **BB-20** | Direktori & Tambah Pemasok | Buka **Pemasok**, klik **Tambah pemasok**, isi data lalu simpan | Pemasok baru tampil di direktori selama sesi aktif. | ⬜ |
| **BB-21** | Laporan & Preview Ekspor | Buka **Laporan**, klik tombol ekspor PDF/XLSX atau CSV | CSV demo dapat diunduh; modal preview ekspor PDF/XLSX menjelaskan batasan prototype (ekspor penuh di tahap backend). | ⬜ |
| **BB-22** | Akun Owner & Logout | Buka **Akun Owner**, uji edit profil dan klik tombol keluar | Modal konfirmasi keluar muncul; setelah konfirmasi, pengguna kembali ke halaman Login. | ⬜ |
