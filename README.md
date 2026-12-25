# Sakila Inventory — Frontend

Frontend Sistem Informasi Manajemen Persediaan Barang Kerudung Toko Hijab Sakila. Dibangun dengan React + Vite + Tailwind CSS dan terhubung ke backend Express `sot_backend`.

## Menjalankan proyek

Persyaratan: Node.js 18+ dan npm.

```bash
npm install
npm run dev
```

Buka URL yang ditampilkan Vite (biasanya `http://localhost:5173`). Untuk build:

```bash
npm run build
npm run preview
```

Atur `VITE_API_URL` di `.env` ke base URL API, misalnya `http://localhost:3000/api/v1`, dan jalankan backend sebelum menggunakan aplikasi.

## Fitur terhubung
- Login, logout, role, dan profil pengguna.
- Dashboard, produk/varian, kategori untuk formulir, dan pemasok.
- Transaksi barang masuk/keluar, stock opname, dan alur restock yang tersedia.
- Mutasi stok, notifikasi, pengaturan, serta laporan stok/mutasi/restock.
- Ekspor CSV di browser dari data API yang dimuat.
- Layout responsif untuk desktop dan mobile.

## Batasan
Backend belum menyediakan endpoint untuk perubahan password, ekspor PDF/XLSX, atau pengiriman email/WhatsApp otomatis. UI administrasi akun, perubahan/penghapusan pemasok, CRUD kategori, dan beberapa alur detail/draft transaksi juga belum tersedia. Laporan tersedia sebagai JSON; kegagalan API ditampilkan di UI dan tidak diganti dengan data dummy.

## Dokumen sumber
Lihat `docs/SOT.md`, `docs/UI-GUIDELINE.md`, `docs/IMPLEMENTATION_PLAN.md`, `AGENTS.md`, dan `EXECUTION_PROMPT.md`.
