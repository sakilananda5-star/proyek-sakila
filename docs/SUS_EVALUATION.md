# Evaluasi Usability — System Usability Scale (SUS)

Dokumen ini merupakan instrumen evaluasi kegunaan (*System Usability Scale* / SUS) untuk menilai kemudahan penggunaan prototype frontend **Sistem Informasi Manajemen Persediaan Barang Kerudung Toko Hijab Sakila Kab. Bogor**.

---

## 1. Kuesioner SUS (Skala Likert 1–5)

Responden (Owner / Staf Gudang Toko Hijab Sakila) diminta memberi nilai dari **1 (Sangat Tidak Setuju)** hingga **5 (Sangat Setuju)** setelah mencoba alur utama aplikasi (Login, Dashboard, Produk & Varian, Transaksi Stok, Peringatan Restock, Pemasok, dan Laporan).

| No | Pernyataan | 1 | 2 | 3 | 4 | 5 |
| :-: | :--- | :-: | :-: | :-: | :-: | :-: |
| 1 | Saya merasa akan sering menggunakan sistem inventaris ini. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 2 | Saya merasa sistem ini terlalu rumit untuk pengelolaan stok kerudung. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 3 | Saya merasa sistem ini mudah digunakan. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 4 | Saya merasa membutuhkan bantuan teknis untuk dapat menggunakan sistem ini. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 5 | Saya merasa fitur-fitur dalam sistem ini (stok masuk/keluar, opname, restock) terintegrasi dengan baik. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 6 | Saya merasa ada terlalu banyak ketidakkonsistenan dalam sistem ini. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 7 | Saya membayangkan kebanyakan orang akan cepat belajar menggunakan sistem ini. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 8 | Saya merasa sistem ini sangat merepotkan/canggung untuk digunakan. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 9 | Saya merasa sangat percaya diri saat menggunakan sistem ini. | ☐ | ☐ | ☐ | ☐ | ☐ |
| 10 | Saya perlu mempelajari banyak hal terlebih dahulu sebelum dapat menggunakan sistem ini. | ☐ | ☐ | ☐ | ☐ | ☐ |

---

## 2. Rumus Perhitungan Skor SUS

Untuk setiap responden:
- **Item ganjil (1, 3, 5, 7, 9):** $\text{Skor} = \text{Nilai} - 1$
- **Item genap (2, 4, 6, 8, 10):** $\text{Skor} = 5 - \text{Nilai}$
- **Total Skor SUS:**
  $$\text{SUS Score} = \left(\sum_{i=1}^{10} \text{Skor}_i\right) \times 2{,}5$$

Rentang skor akhir adalah **0 – 100**.

---

## 3. Tabel Rekapitulasi Responden (Template)

| Responden | Peran | Q1 | Q2 | Q3 | Q4 | Q5 | Q6 | Q7 | Q8 | Q9 | Q10 | Skor SUS |
| :--- | :--- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| R1 | Owner (Sakila Putri) | - | - | - | - | - | - | - | - | - | - | - |
| R2 | Admin / Staf Gudang | - | - | - | - | - | - | - | - | - | - | - |
| R3 | Penguji Tambahan | - | - | - | - | - | - | - | - | - | - | - |
| **Rata-rata** | | | | | | | | | | | | **-** |

---

## 4. Kriteria Interpretasi Skor SUS

| Rentang Skor | Grade | Kategori Penerimaan | Keterangan |
| :---: | :---: | :--- | :--- |
| **80,3 – 100** | A | *Excellent* (Sangat Baik) | Siap dilanjutkan ke tahap implementasi backend tanpa revisi mayor UI. |
| **68 – 80,2** | B / C | *Good / Acceptable* (Baik) | Layak digunakan, lakukan penyempurnaan minor berdasarkan umpan balik. |
| **51 – 67,9** | D | *Marginal* (Kurang) | Memerlukan perbaikan alur navigasi atau kejelasan label sebelum tahap backend. |
| **0 – 50,9** | F | *Not Acceptable* (Tidak Layak) | Perlu perancangan ulang antarmuka. |
