# Rancangan Kontrak API

**Status:** backend Phase 1 (health dan akun) diimplementasikan; endpoint modul bisnis belum diimplementasikan.  
**Basis:** `SOT.md`; database MySQL 8+ dan bearer token Laravel Sanctum dipilih.

## 1. Konvensi

- Prefix: `/api/v1`.
- Request dan response memakai JSON UTF-8.
- Tanggal/waktu ditransmisikan sebagai ISO 8601 dengan zona waktu; agregasi laporan memakai `Asia/Jakarta`.
- Identitas aktor diambil dari sesi/token terautentikasi. Klien tidak boleh menentukan `created_by`, `approved_by`, atau pemilik laporan.
- Koleksi mendukung `page`, `per_page`, `sort`, dan filter yang disebutkan endpoint. Batas maksimum `per_page` harus ditetapkan pada implementasi.
- Contoh respons menggunakan bentuk umum berikut:

```json
{
  "data": {},
  "meta": {}
}
```

- Error memakai bentuk seragam:

```json
{
  "error": {
    "code": "validation_failed",
    "message": "Data yang dikirim tidak valid.",
    "details": {},
    "request_id": "opaque-id"
  }
}
```

`meta` dapat dihilangkan jika tidak diperlukan. `request_id` adalah identitas korelasi, bukan kredensial.

## 2. Matriks akses usulan

| Kapabilitas | Owner | Admin/Staf Gudang |
|---|---:|---:|
| Login, logout, lihat/edit profil sendiri, ubah password sendiri | Ya | Ya |
| Lihat, tambah, ubah, arsipkan produk/varian | Ya | Lihat dan tambah saja |
| Kelola pemasok dan akun pengguna | Ya | Tidak |
| Catat dan konfirmasi barang masuk/keluar | Ya | Ya |
| Buat hasil hitung stock opname | Ya | Ya, dikirim untuk persetujuan |
| Setujui/tolak stock opname dan terapkan adjustment | Ya | Tidak |
| Lihat daftar stok rendah | Ya | Ya, hanya untuk dilaporkan ke Owner |
| Buat/ubah/putuskan pengajuan restock | Ya | Tidak; hanya melihat peringatan stok rendah |
| Laporan lintas pengguna/periode dan ekspor | Ya | Tidak |
| Rekap harian aktivitas sendiri | Ya | Ya |

Otorisasi harus diperiksa pada server untuk setiap resource dan aksi. Menyembunyikan tombol di UI bukan kontrol akses.

## 3. Endpoint

Semua endpoint selain login memerlukan autentikasi.

**Tersedia pada Phase 1:** `GET /api/v1/health`, `POST /api/v1/auth/login`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`, `PATCH /api/v1/users/me`, `PATCH /api/v1/users/me/password`, dan Owner-only `GET /api/v1/users`. Health hanya berstatus `ok` setelah query `SELECT 1` berhasil. Pembuatan Owner awal dilakukan melalui perintah Artisan interaktif; tidak ada akun atau password bawaan.

### Autentikasi dan akun

| Method dan path | Akses | Perilaku |
|---|---|---|
| `POST /auth/login` | Publik | Verifikasi email/password aktif dan mengembalikan bearer token Sanctum. |
| `POST /auth/logout` | Owner, Admin | Mencabut token Sanctum yang sedang digunakan. |
| `GET /auth/me` | Owner, Admin | Mengembalikan identitas dan role akun aktif. |
| `PATCH /users/me` | Owner, Admin | Mengubah nama, email, dan kontak akun aktif; email unik. |
| `PATCH /users/me/password` | Owner, Admin | Memvalidasi password lama dan memperbarui hash password. |
| `GET /users` | Owner | Daftar akun dan role; tanpa password/hash. |
| `POST /users` | Owner | Membuat akun Owner/Admin sesuai aturan akun yang akan disahkan. |
| `PATCH /users/{userId}` | Owner | Memperbarui profil, role, atau status akun. |
| `DELETE /users/{userId}` | Owner | Usulan: menonaktifkan akun, bukan menghapus histori aktor. |

Request login:

```json
{
  "email": "operator@example.invalid",
  "password": "user-supplied-secret"
}
```

Respons login tidak pernah mengembalikan password atau hash. Token dikirim pada request berikutnya melalui header `Authorization: Bearer <token>`; masa berlaku dan kebijakan rotasi token perlu ditetapkan sebelum rilis produksi.

### Produk, varian, kategori, pemasok

| Method dan path | Akses | Perilaku |
|---|---|---|
| `GET /products` | Owner, Admin | Daftar produk; filter `q`, `category_id`, `stock_status`, dan status aktif. |
| `POST /products` | Owner, Admin | Membuat produk beserta varian awal bila dikirim dalam payload yang sama. |
| `GET /products/{productId}` | Owner, Admin | Detail produk dan varian aktif. |
| `PATCH /products/{productId}` | Owner | Mengubah produk, kategori, serta data varian dan safety stock. |
| `DELETE /products/{productId}` | Owner | Usulan: arsipkan produk/varian; tidak menghapus riwayat stok yang merujuk padanya. |
| `GET /categories` | Owner, Admin | Daftar kategori aktif untuk pembacaan/form produk. |
| `POST /categories` | Owner | Membuat kategori. |
| `PATCH /categories/{categoryId}` | Owner | Mengubah kategori. |
| `DELETE /categories/{categoryId}` | Owner | Usulan: menonaktifkan kategori bila masih direferensikan. |
| `GET /suppliers` | Owner | Daftar pemasok. |
| `POST /suppliers` | Owner | Membuat pemasok. |
| `GET /suppliers/{supplierId}` | Owner | Detail pemasok dan varian terkait. |
| `PATCH /suppliers/{supplierId}` | Owner | Mengubah data pemasok. |
| `DELETE /suppliers/{supplierId}` | Owner | Usulan: menonaktifkan pemasok yang sudah direferensikan. |

Contoh pembuatan produk:

```json
{
  "name": "Kerudung Contoh",
  "category_id": "category-id",
  "description": null,
  "variants": [
    {
      "sku": "SKL-VO-PM-001",
      "barcode": null,
      "material": "Voal",
      "model": "Pashmina",
      "color": "Mocca",
      "size": "180 x 75 cm",
      "unit_price": 32000,
      "safety_stock": 10,
      "opening_stock": 0
    }
  ]
}
```

SKU harus unik. `opening_stock` bukan jalan pintas untuk mengubah stok setelah varian dibuat; stok awal nonnol harus dicatat sebagai transaksi masuk agar memiliki referensi dan aktor.

### Transaksi stok dan mutasi

| Method dan path | Akses | Perilaku |
|---|---|---|
| `GET /stock-transactions` | Owner; Admin hanya transaksi sendiri | Daftar transaksi dengan filter jenis, status, varian, petugas, dan rentang tanggal. |
| `POST /stock-transactions` | Owner, Admin | Membuat transaksi masuk/keluar beserta item, referensi, dan catatan. |
| `POST /stock-transactions/{transactionId}/confirm` | Owner, Admin | Mengonfirmasi transaksi secara atomik; barang keluar ditolak jika stok tidak mencukupi. |
| `POST /stock-transactions/{transactionId}/cancel` | Owner | Usulan baseline: hanya transaksi yang belum dikonfirmasi dapat dibatalkan; pembatalan transaksi terkonfirmasi memerlukan keputusan domain tersendiri. |
| `GET /stock-movements` | Owner; Admin hanya mutasi sendiri | Riwayat kronologis, filter varian, jenis, petugas, dan periode. |

Contoh pembuatan transaksi:

```json
{
  "type": "in",
  "reference": "INV-2026-001",
  "supplier_id": "supplier-id",
  "notes": "Penerimaan barang",
  "items": [
    {
      "product_variant_id": "variant-id",
      "quantity": 12,
      "unit_cost": 25000
    }
  ]
}
```

Konfirmasi harus mengunci/menguji stok terkini dan memperbarui seluruh item transaksi dalam satu database transaction. Stok tidak boleh negatif. Strategi idempotency untuk retry jaringan ditetapkan sebelum implementasi.

### Stock opname

| Method dan path | Akses | Perilaku |
|---|---|---|
| `GET /stock-opnames` | Owner; Admin hanya pengajuan sendiri | Daftar hasil opname dan statusnya. |
| `POST /stock-opnames` | Owner, Admin | Menyimpan snapshot stok sistem dan jumlah fisik. Pengajuan Admin berstatus menunggu persetujuan; Owner dapat mengonfirmasi melalui aksi approval. |
| `GET /stock-opnames/{opnameId}` | Owner; Admin pemilik pengajuan | Detail opname beserta selisih per varian. |
| `POST /stock-opnames/{opnameId}/approve` | Owner | Menerapkan seluruh adjustment secara atomik dan mencatat approver. |
| `POST /stock-opnames/{opnameId}/reject` | Owner | Menolak pengajuan dengan alasan; tidak mengubah stok. |

Setiap item menyimpan `system_stock`, `physical_stock`, `difference`, dan alasan. Nilai selisih dihitung server sebagai `physical_stock - system_stock`; klien tidak menentukan hasil akhir adjustment.

### Peringatan dan pengajuan restock

| Method dan path | Akses | Perilaku |
|---|---|---|
| `GET /restock-alerts` | Owner, Admin | Daftar varian dengan `stock_on_hand <= safety_stock`. Admin menerima data untuk pelaporan dan tidak dapat mengubah status pengadaan. |
| `GET /restock-requests` | Owner | Daftar usulan, rekomendasi, pemasok, approval, dan status pesanan. |
| `POST /restock-requests` | Owner | Membuat pengajuan restock. |
| `POST /restock-requests/{requestId}/approve` | Owner | Menyetujui pengajuan dan mencatat approver. |
| `POST /restock-requests/{requestId}/reject` | Owner | Menolak pengajuan dengan alasan. |
| `POST /restock-requests/{requestId}/order` | Owner | Menandai pesanan diterbitkan setelah mekanisme PO disepakati. |
| `POST /restock-requests/{requestId}/receive` | Owner | Mencatat penerimaan; harus menghasilkan transaksi masuk yang terlacak, bukan mengganti stok langsung. |

Rumus prototype `max(2 × safety_stock − stock_on_hand, safety_stock)` hanya baseline. Nilai rekomendasi dan aturan status final perlu disahkan Owner sebelum implementasi.

### Laporan dan notifikasi

| Method dan path | Akses | Perilaku |
|---|---|---|
| `GET /reports/inventory` | Owner | Stok dan safety stock per SKU/varian. |
| `GET /reports/movements` | Owner | Mutasi berdasarkan periode, jenis, varian, atau petugas. |
| `GET /reports/restock` | Owner | Usulan, rekomendasi, pemasok, dan status persetujuan. |
| `GET /reports/my-daily-activity` | Owner, Admin | Hanya transaksi yang dicatat akun aktif pada hari kalender toko. Batas hari ditentukan zona waktu yang disahkan. |
| `GET /reports/{reportType}/exports/{format}` | Owner | Target ekspor `pdf`/`xlsx`; format, kolom, dan generator belum dipilih. |
| `GET /notifications` | Owner, Admin | Daftar notifikasi in-app milik akun aktif. |
| `POST /notifications/{notificationId}/read` | Owner, Admin pemilik notifikasi | Menandai notifikasi sebagai dibaca. |

Kanal email dan WhatsApp tidak termasuk implementasi kontrak awal; penyedia, persetujuan, biaya, retry, dan deduplikasi harus disepakati terlebih dahulu.

## 4. Validasi dan kode respons

- `401 unauthenticated`: sesi/token tidak valid atau kedaluwarsa.
- `403 forbidden`: role atau kepemilikan resource tidak memberi akses.
- `404 not_found`: resource tidak ada atau tidak terlihat bagi aktor.
- `409 conflict`: transisi status tidak valid, SKU bentrok, stok berubah, atau permintaan duplikat.
- `422 validation_failed`: field tidak valid, jumlah nonpositif, safety stock negatif, atau stok keluar melebihi stok tersedia.
- `429 too_many_requests`: pembatasan percobaan login atau throttling API.

Jangan mengembalikan detail hash password, secret, token, atau data akun lain dalam error.

## 5. Keputusan sebelum implementasi

1. Tetapkan apakah akun Owner tunggal, bagaimana reset password, serta masa berlaku dan rotasi bearer token.
2. Sahkan status, pembatalan, dan koreksi transaksi stok yang sudah dikonfirmasi.
3. Sahkan revisi/penolakan stock opname dan aturan jika stok berubah setelah penghitungan.
4. Sahkan transisi PO/penerimaan; penerimaan tetap harus membuat transaksi masuk terlacak.
5. Sahkan kanal/provider notifikasi, kolom ekspor, dan formula restock final.

Keputusan Phase 1: MySQL 8+, Laravel Sanctum bearer token, arsip alih-alih hapus permanen, zona laporan `Asia/Jakarta`, pemasok varian opsional, Admin dapat mengonfirmasi transaksi masuk/keluar, dan hanya Owner dapat menyetujui stock opname/restock. Migrasi Phase 1 mencakup akun, role/status, dan token Sanctum. Endpoint/master data inventaris tetap menunggu persetujuan fase berikutnya.
