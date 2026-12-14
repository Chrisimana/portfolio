---
category: business-intelligence
title: 'Lonjakan Lebaran & Kinerja Cabang: Analisis Penjualan DQLab Fashion 2017'
shortDescription: Dashboard Power BI dari 118.517 transaksi retail fashion 2017 yang menemukan lonjakan revenue Juni +63% menjelang Lebaran.
subcategory: dashboard
projectType: personal
status: COMPLETED
role: BI Analyst
featured: false
featuredOrder: null
start: 2026-11-15
end: 2026-11-15
published: true
cover:
  src: /uploads/projects/dqlab-fashion-cover.webp
  alt: Cover proyek
technologies:
  - power-bi
links:
  dashboard: ''
  report: ''
  other:
    - label: Dokumen
      url: https://drive.google.com/drive/folders/18oL0pvt32g8SjQyAG9ZgEoTxPcZ-UAEx?usp=drive_link
gallery:
  - src: /uploads/projects/dqlab-fashion-dashboard.webp
    alt: Dashboard Power BI dengan kartu KPI, revenue bulanan, revenue per kategori dan cabang, tabel produk, serta slicer
  - src: /uploads/projects/dqlab-fashion-tren-lebaran.webp
    alt: Grafik revenue bulanan 2017 dan revenue harian Juni yang melonjak pada 14–25 Juni menjelang Idul Fitri
  - src: /uploads/projects/dqlab-fashion-kinerja-cabang.webp
    alt: 'Grafik revenue bulanan per cabang: Surabaya turun di Februari dan Jakarta 2 tanpa transaksi'
businessIntelligence:
  embedUrl: ''
  stakeholders:
    - Manajemen pusat (VP Sales / Finance)
    - Kepala cabang
    - Tim merchandising dan operasional
  kpis:
    - name: Total Revenue
      description: jumlah unit × harga produk (SUMX + RELATED) = Rp 59,96 M
    - name: Total Unit
      description: Total unit terjual = 236.746 unit
    - name: Revenue per Unit
      description: Total Revenue / Total Unit = ±Rp 253 rb
    - name: '% Revenue'
      description: Kontribusi tiap produk atau kategori terhadap total (CALCULATE + ALL)
    - name: MoM %
      description: Pertumbuhan revenue dibanding bulan sebelumnya (DATEADD)
    - name: Rank Produk
      description: Peringkat produk berdasarkan revenue (RANKX)
  dataSources: |-
    Sumber data: dataset live session Bootcamp Power BI DQLab berupa 6 file CSV, yaitu Transaksi Penjualan (118.517 baris, Januari–Desember 2017), Master Produk (25 produk), Master Cabang (5 cabang), Kategori Produk (5 kategori), Perubahan Harga, dan Kalender Liburan 2017.

    Proses ETL di Power Query:
    1. Mengekstrak Kode Cabang dari 6 karakter pertama kode transaksi (mis. CAB001-00001 -> CAB001), karena tabel transaksi tidak punya kolom cabang.
    2. Memperbaiki header Master Cabang dan Kategori Produk yang belum terbaca sebagai nama kolom.
    3. Mengecek dan menetapkan tipe data (tanggal, teks, bilangan bulat untuk jumlah dan harga).
    4. Membuat tabel Date untuk tahun 2017 sebagai dasar analisis waktu.

    Validasi: Total Unit 236.746 dan Total Revenue Rp 59.961.129.000 dicocokkan ulang dengan perhitungan langsung dari data mentah.
  dataModel: |-
    Star schema dengan Transaksi Penjualan sebagai tabel fakta (satu baris = satu produk dalam satu transaksi) dan tiga dimensi:
    - Master Produk (Kode Produk Final): nama produk, kategori, dan Harga Awal.
    - Master Cabang (Kode Cabang): nama cabang, lokasi, dan provinsi.
    - Date (Date): tabel tanggal 2017 yang ditandai sebagai Date Table, dipakai untuk tren bulanan dan MoM.

    Semua relasi many-to-one (*:1) dengan filter satu arah dari dimensi ke fakta. Kategori Produk dimuat sebagai tabel referensi.

    Measure DAX: Total Revenue (SUMX + RELATED ke Harga Awal), Total Unit, Revenue per Unit, % Revenue (CALCULATE + ALL), MoM % (DATEADD), dan Rank Produk (RANKX).
  dataModelDiagram:
    src: /uploads/projects/dqlab-fashion-star-schema.webp
    alt: Diagram star schema
  pages:
    - title: Ringkasan Penjualan 2017
      description: 'Satu halaman executive dashboard: 3 kartu KPI (Total Revenue, Total Unit, Revenue per Unit), tren revenue bulanan, revenue per kategori dan per cabang, tabel produk dengan % revenue, serta slicer cabang dan kategori.'
      image:
        src: /uploads/projects/dqlab-fashion-dashboard.webp
        alt: dashboard
  insights:
    - title: Lonjakan Lebaran
      detail: Revenue Juni Rp 7,94 M (+63% MoM) dengan 31.331 unit, dibanding ±19 ribu unit di bulan lain. Lonjakan terjadi 14–25 Juni (H-12 Idul Fitri) dengan revenue harian ±2,8x hari biasa.
    - title: Revenue mengikuti harga, bukan volume
      detail: Unit terjual tiap kategori hampir sama (±47 ribu), tetapi Gaun menyumbang 32,6% revenue dan Aksesoris hanya 9,2%. Jaket, Maxi Dress, dan Dress saja menyumbang 33% revenue.
    - title: Cabang perlu dicek
      detail: Empat cabang aktif seimbang (±25% revenue masing-masing). Cabang Jakarta 2 terdaftar tetapi tanpa transaksi, dan Surabaya turun ke Rp 727 jt di Februari (±37% di bawah bulan biasa).
seo: null
---

## Konteks Bisnis

DQLab Fashion adalah retail fashion dengan 5 cabang terdaftar (Medan, Surabaya, Makassar, Jakarta 1, Jakarta 2) dan 25 produk dalam 5 kategori. Selama ini manajemen hanya melihat jumlah unit terjual, belum nilai Rupiah. Proyek ini menjawab tiga pertanyaan: berapa revenue setahun dan bagaimana trennya per bulan, kategori dan produk apa penyumbang terbesar, serta cabang mana yang perlu perhatian. Hasilnya executive dashboard dalam Rupiah dan rekomendasi untuk perencanaan stok, promosi, dan target cabang tahun berikutnya.

## Rekomendasi

- **Persiapan Lebaran mulai H-14.** Tim merchandising menyiapkan stok ±2,5–3x kebutuhan harian dan memulai kampanye Lebaran dua minggu sebelum Idul Fitri, dengan fokus Gaun dan Atasan.
- **Bundling produk premium.** Tim marketing memasangkan Jaket, Maxi Dress, dan Dress dengan aksesoris, karena ketiga produk itu menyumbang 33% revenue sementara Aksesoris hanya 9,2% walau unitnya setara.
- **Konfirmasi status cabang.** Tim operasional mengecek status Cabang Jakarta 2 dan penyebab turunnya Surabaya (30 Januari–8 Maret) sebelum target cabang tahun berikutnya ditetapkan.

## Keterbatasan & Langkah Lanjut

- Data hanya mencakup 2017, jadi perbandingan YoY belum bisa dihitung.
- Revenue memakai Harga Awal. Tabel Perubahan Harga belum diterapkan karena sebagian nilainya janggal dan perlu divalidasi dulu.
- Tidak ada data biaya, stok, dan promo, sehingga profit dan margin belum bisa dianalisis.

Langkah berikutnya: menghitung revenue dengan harga yang berlaku per tanggal, menambah data tahun berikutnya untuk menguji apakah pola Lebaran berulang, dan menganalisis margin serta basket (produk yang sering dibeli bersama).

## Yang Saya Pelajari

Proyek ini melatih saya membangun alur BI dari data mentah sampai rekomendasi: membersihkan data di Power Query, menyusun star schema, menulis measure DAX dengan konteks filter (CALCULATE, ALL, DATEADD, RANKX), dan menyajikan temuan dalam satu halaman dashboard. Saya juga belajar menelusuri angka yang janggal dengan 5 Whys dan menuliskan keterbatasan data secara jujur.
