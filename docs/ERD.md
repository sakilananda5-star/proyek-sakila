# Rancangan ERD Konseptual

**Status:** migrasi akun/token Phase 1 diimplementasikan; belum merupakan skema operasional lengkap.  
Target database MySQL 8+ dengan InnoDB dan `utf8mb4`. Detail tipe, panjang kolom, strategi ID, indeks, dan aturan penghapusan ditetapkan pada migrasi.

## 1. Diagram relasi

```mermaid
erDiagram
    USERS ||--o{ STOCK_TRANSACTIONS : records
    USERS o|--o{ STOCK_TRANSACTIONS : confirms
    USERS ||--o{ PERSONAL_ACCESS_TOKENS : owns
    USERS ||--o{ STOCK_OPNAMES : counts
    USERS o|--o{ STOCK_OPNAMES : approves
    USERS o|--o{ RESTOCK_REQUESTS : requests
    USERS o|--o{ RESTOCK_REQUESTS : approves
    USERS ||--o{ NOTIFICATIONS : receives

    CATEGORIES ||--o{ PRODUCTS : classifies
    PRODUCTS ||--|{ PRODUCT_VARIANTS : has
    SUPPLIERS o|--o{ PRODUCT_VARIANTS : preferred_for
    SUPPLIERS o|--o{ STOCK_TRANSACTIONS : source_for
    SUPPLIERS o|--o{ RESTOCK_REQUESTS : proposed_for

    STOCK_TRANSACTIONS ||--|{ STOCK_TRANSACTION_ITEMS : contains
    PRODUCT_VARIANTS ||--o{ STOCK_TRANSACTION_ITEMS : moves

    STOCK_OPNAMES ||--|{ STOCK_OPNAME_ITEMS : counts
    PRODUCT_VARIANTS ||--o{ STOCK_OPNAME_ITEMS : counted

    PRODUCT_VARIANTS ||--o{ RESTOCK_REQUESTS : requested_for
    PRODUCT_VARIANTS o|--o{ NOTIFICATIONS : concerns
```

Relasi pemasok ke varian (`preferred_supplier`) bersifat opsional pada rancangan ini karena SOT belum memutuskan apakah pemasok wajib per varian atau hanya dicatat pada transaksi/pengajuan restock. Migrasi saat ini hanya membuat akun beserta role/status dan tabel token Sanctum; entitas inventaris belum dimigrasikan.

## 2. Entitas dan atribut konseptual

### `users`

- `id` — primary key.
- `name`, `email` — email unik.
- `password_hash` — hash dari mekanisme Laravel yang dipilih; tidak pernah dikirim ke klien.
- `role` — `owner` atau `admin`.
- `status` — aktif/nonaktif.
- `created_at`, `updated_at`, `last_login_at`.
- Autentikasi bearer menggunakan Laravel Sanctum; token disimpan dalam tabel terpisah dan hanya hash token yang dipersist.

### `personal_access_tokens`

- Tabel token Laravel Sanctum; `tokenable_type`/`tokenable_id` menunjuk ke `users`.
- Token rahasia hanya ditampilkan sekali saat login dan tidak disimpan dalam bentuk plaintext.
- Kebijakan expiry/rotasi token masih perlu ditetapkan.

### `categories`

- `id` — primary key.
- `name`, `description`, `status`.
- `created_at`, `updated_at`.
- Nama kategori unik untuk kategori aktif, tunduk pada keputusan collation database.

### `suppliers`

- `id` — primary key.
- `name`, `phone`, `email`, `address`, `status`.
- `created_at`, `updated_at`.
- Referensi historis tidak boleh hilang ketika pemasok dinonaktifkan.

### `products`

- `id` — primary key.
- `category_id` — foreign key ke `categories`.
- `name`, `description`, `status`.
- `created_at`, `updated_at`, `archived_at` (jika pola arsip disetujui).

### `product_variants`

- `id` — primary key.
- `product_id` — foreign key ke `products`.
- `preferred_supplier_id` — foreign key nullable ke `suppliers`; kandidat sampai kebijakan pemasok disahkan.
- `sku` — unik dan wajib.
- `barcode` — nullable; harus unik jika diisi.
- `material`, `model`, `color_or_pattern`, `size`.
- `unit_price` — nol atau lebih.
- `safety_stock` — nol atau lebih.
- `stock_on_hand` — nol atau lebih; perubahan hanya melalui transaksi stok atau stock opname yang disetujui.
- `status`, `created_at`, `updated_at`, `archived_at`.

### `stock_transactions`

- `id` — primary key.
- `type` — `in` atau `out`.
- `reference` — referensi faktur/penjualan; aturan keunikan belum ditetapkan.
- `supplier_id` — nullable foreign key ke `suppliers`.
- `status` — baseline SOT: `draft`, `confirmed`, `cancelled`.
- `created_by` — foreign key ke `users`.
- `confirmed_by` — nullable foreign key ke `users`.
- `notes`, `created_at`, `confirmed_at`, `cancelled_at`.

### `stock_transaction_items`

- `id` — primary key.
- `stock_transaction_id` — foreign key ke `stock_transactions`.
- `product_variant_id` — foreign key ke `product_variants`.
- `quantity` — bilangan bulat positif.
- `unit_cost` — nullable; terutama untuk barang masuk.
- Snapshot biaya/nilai historis dan aturan koreksi transaksi masih perlu diputuskan.

### `stock_opnames`

- `id` — primary key.
- `status` — usulan: `draft`, `pending_approval`, `approved`, `rejected`.
- `counted_by` — foreign key ke `users`.
- `approved_by` — nullable foreign key ke `users`; hanya Owner.
- `notes`, `rejection_reason`.
- `created_at`, `submitted_at`, `approved_at`, `rejected_at`.

### `stock_opname_items`

- `id` — primary key.
- `stock_opname_id` — foreign key ke `stock_opnames`.
- `product_variant_id` — foreign key ke `product_variants`.
- `system_stock` — snapshot stok saat hitung dilakukan.
- `physical_stock` — bilangan bulat nol atau lebih.
- `difference` — dihitung server sebagai `physical_stock - system_stock`.
- `reason` — alasan selisih, terutama jika `difference` bukan nol.
- Satu varian hanya sekali dalam satu sesi opname.

### `restock_requests`

- `id` — primary key.
- `product_variant_id` — foreign key ke `product_variants`.
- `supplier_id` — nullable foreign key ke `suppliers`.
- `recommended_quantity` — bilangan bulat positif.
- `status` — baseline SOT: `suggested`, `pending_approval`, `approved`, `ordered`, `received`, `rejected`.
- `requested_by` — nullable/foreign key ke `users`, mengikuti asal usulan.
- `approved_by` — nullable foreign key ke `users`; hanya Owner.
- `notes`, `created_at`, `approved_at`, `ordered_at`, `received_at`.
- Hubungan ke transaksi masuk saat penerimaan perlu ditetapkan sebelum implementasi.

### `notifications`

- `id` — primary key.
- `user_id` — foreign key ke penerima `users`.
- `product_variant_id` — nullable foreign key ke `product_variants`.
- `channel` — baseline `in_app`; kanal eksternal belum dipilih.
- `message`, `status` (`pending`, `sent`, `failed`, `read`).
- `created_at`, `sent_at`, `read_at`.
- Pesan eksternal tidak boleh dikirim sebelum provider, persetujuan Owner, credential handling, retry, dan deduplikasi disahkan.

## 3. Aturan integritas penting

1. `stock_on_hand` tidak boleh negatif; `safety_stock` tidak boleh negatif.
2. SKU unik, kuantitas transaksi positif, dan stok keluar divalidasi terhadap stok terkini.
3. Konfirmasi transaksi multi-item memperbarui stok dan status transaksi secara atomik.
4. Approval stock opname membuat adjustment yang terlacak; pengajuan Admin tidak mengubah stok sebelum disetujui Owner.
5. Approval, pembatalan, dan penolakan menyimpan aktor serta waktunya. Riwayat tidak dihapus fisik ketika master data diarsipkan.
6. Alert dihitung dari `stock_on_hand <= safety_stock`; hindari menyimpan status alert turunan yang dapat kedaluwarsa.
7. Rekomendasi restock menggunakan rumus baseline prototype hanya sampai rumus final disahkan.
8. Strategi lock/concurrency, indeks final, serta aturan cascade/restrict FK perlu diverifikasi terhadap migrasi MySQL.

## 4. Keputusan yang perlu disahkan

Rujuk `SOT.md` bagian **Keputusan yang masih perlu disahkan** dan `API_CONTRACT.md` bagian **Keputusan sebelum implementasi**. Migrasi Phase 1 hanya mencakup akun/role dan token; entitas inventaris lain memerlukan persetujuan fase berikutnya.
