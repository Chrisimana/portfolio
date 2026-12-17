---
category: data-analysis
title: 'E-Commerce Analytics: Kategori Terlaris, Keterlambatan Pengiriman, dan Segmentasi RFM'
shortDescription: 'Analisis 96.470 pesanan marketplace Brasil dan dashboard Streamlit: keterlambatan menurunkan skor ulasan dari 4,29 ke 2,57, retensi hanya 3%.'
subcategory: exploratory
projectType: personal
status: COMPLETED
role: Data Analyst
featured: false
featuredOrder: null
start: 2026-12-12
end: 2026-12-12
published: true
cover:
  src: /uploads/projects/ecommerce-cover.webp
  alt: Cover proyek
technologies:
  - jupyter
  - pandas
  - plotly
  - python
  - streamlit
links:
  notebook: https://github.com/Chrisimana/ecommerce-analysis/blob/main/ecommerce-analysis-main.ipynb
  report: ''
  slides: ''
  other:
    - label: Demo
      url: https://chrisimana-ecommerce-analysis.streamlit.app/
    - label: Repository github
      url: https://github.com/Chrisimana/ecommerce-analysis
gallery:
  - src: /uploads/projects/ecommerce-dashboard.webp
    alt: 'Halaman utama dashboard: filter tanggal dan negara bagian, lima kartu KPI, dan grafik pendapatan per kategori'
  - src: /uploads/projects/ecommerce-keterlambatan-ulasan.webp
    alt: Grafik skor ulasan yang turun seiring lamanya keterlambatan dan rata-rata waktu pengiriman per negara bagian
  - src: /uploads/projects/ecommerce-segmentasi-rfm.webp
    alt: 'Grafik segmentasi pelanggan RFM: persen pelanggan dan persen pendapatan per segmen, beserta tabel karakteristiknya'
dataAnalysis:
  questions:
    - Kategori produk apa yang menyumbang pendapatan terbesar dan terkecil, dan seberapa terkonsentrasi pendapatan pada kategori teratas?
    - Bagaimana tren jumlah pesanan dan pendapatan bulanan, kapan puncaknya, dan berapa pertumbuhannya pada Januari–Agustus 2017 dibanding 2018?
    - Apakah keterlambatan pengiriman menurunkan skor ulasan pelanggan, dan di negara bagian mana waktu pengiriman paling lama?
  dataset:
    name: Brazilian E-Commerce Public Dataset by Olist
    source: Kaggle (Olist)
    url: https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce
    size: 6 tabel, 99.441 pesanan, 112.650 item
    period: Sep 2016 – Agu 2018
  cleaningSteps:
    - Menggabungkan 6 tabel relasional (orders, order_items, products, customers, order_reviews, terjemahan kategori) lewat order_id, product_id, dan customer_id.
    - Hanya memakai pesanan berstatus delivered dan mengeluarkan 8 pesanan tanpa tanggal tiba, sehingga tersisa 96.470 pesanan dan 110.189 item.
    - Menangani 547 pesanan yang punya lebih dari satu ulasan dengan mengambil ulasan terbaru, supaya pendapatan tidak terhitung ganda saat tabel digabung.
    - Menerjemahkan kategori ke bahasa Inggris, melengkapi 2 kategori yang tidak ada di tabel terjemahan, dan memberi label unknown pada 610 produk tanpa kategori.
    - Memakai customer_unique_id untuk analisis pelanggan, karena customer_id selalu baru di setiap pesanan.
    - Mengecek outlier durasi pengiriman dengan IQR (5.022 pesanan di atas 28,5 hari). Data ini tidak dihapus karena merupakan keterlambatan nyata.
    - 'Membuat fitur baru: durasi pengiriman, jumlah hari terlambat, status terlambat, dan kelompok keterlambatan, lalu menyimpan data bersih untuk dashboard.'
  insights:
    - title: Pendapatan terkonsentrasi
      detail: health_beauty tertinggi (R$ 1,23 juta; 9,3%), diikuti watches_gifts dan bed_bath_table. 10 kategori teratas menyumbang 62,4% pendapatan, dan 18 dari 74 kategori sudah mencapai 80%.
    - title: Tumbuh dari volume, bukan harga
      detail: Pesanan memuncak pada November 2017 (7.288), dengan 1.147 pesanan pada 24 November (Black Friday). Januari–Agustus 2018, pesanan naik 139,9% dan pendapatan 141,1%, sementara nilai rata-rata pesanan tetap ≈R$ 136.
    - title: Keterlambatan menekan kepuasan
      detail: 8,1% pesanan terlambat. Skor ulasan rata-rata 4,29 untuk pesanan tepat waktu dan 2,57 untuk yang terlambat. Pengiriman ke SP rata-rata 8,8 hari, sedangkan ke AL 24,5 hari.
    - title: Retensi sangat rendah
      detail: Hanya 3,0% dari 93.350 pelanggan unik yang membeli lebih dari sekali. Segmen Baru - Bernilai Tinggi dan Hampir Hilang - Bernilai Tinggi masing-masing menyumbang ≈29% pendapatan.
  recommendations:
    - Tim merchandising memprioritaskan stok dan kampanye pada kategori teratas, dan tim logistik menambah kapasitas jauh sebelum momen puncak seperti Black Friday.
    - Tim logistik membuat estimasi pengiriman yang realistis untuk wilayah utara dan timur laut (AL, PA, MA, CE), misalnya lewat gudang atau mitra regional, karena keterlambatan lebih dari 3 hari menurunkan skor drastis.
    - Tim marketing mengirim penawaran pembelian lanjutan ke segmen Baru - Bernilai Tinggi dan menjalankan kampanye win-back untuk segmen Hampir Hilang - Bernilai Tinggi.
    - 'Tim kategori meninjau kategori yang kontribusinya sangat kecil: dipertahankan, digabung, atau dipromosikan.'
seo: null
---

## Latar Belakang

Proyek akhir kelas Belajar Fundamental Analisis Data di Coding Camp powered by DBS Foundation x Dicoding. Sebuah marketplace e-commerce di Brasil ingin tahu produk apa yang paling menghasilkan, kapan pesanan paling ramai, dan seberapa besar kualitas pengiriman memengaruhi kepuasan pelanggan, supaya stok, promosi, dan layanan logistik bisa direncanakan lebih tepat. Data yang dipakai adalah Brazilian E-Commerce Public Dataset by Olist.

## EDA

Analisis dikerjakan di Jupyter Notebook dengan pandas dan NumPy, lalu divisualisasikan dengan Matplotlib dan Seaborn. Data dikelompokkan per kategori, bulan, hari dan jam, kelompok keterlambatan, serta negara bagian. Konsentrasi pendapatan dilihat dengan kurva Pareto, dan hubungan durasi pengiriman dengan skor ulasan diukur dengan korelasi Spearman.

Sebagai analisis lanjutan, pelanggan disegmentasi dengan RFM (Recency, Frequency, Monetary) menjadi tujuh segmen, seperti Baru - Bernilai Tinggi, Hampir Hilang - Bernilai Tinggi, Loyal, dan Hilang.

Temuan penting justru muncul saat assessing data: 547 pesanan punya lebih dari satu ulasan. Kalau tabel langsung digabung, baris pesanan akan terduplikasi dan pendapatan terhitung ganda.

## Dashboard

Hasil analisis disajikan dalam dashboard Streamlit dengan grafik Plotly. Fiturnya:

- Filter rentang tanggal dan negara bagian yang berlaku untuk seluruh grafik dan angka.
- Kartu KPI: total pendapatan, total pesanan, rata-rata nilai pesanan, persentase pesanan terlambat, dan skor ulasan rata-rata.
- Pendapatan per kategori dengan pilihan urutan dan jumlah kategori, kurva Pareto, dan kategori terendah.
- Tren pesanan, pendapatan, dan nilai rata-rata per bulan.
- Skor ulasan per kelompok keterlambatan dan waktu pengiriman per negara bagian.
- Segmentasi pelanggan RFM.
- Teks insight yang ikut berubah mengikuti filter.

## Keterbatasan & Langkah Lanjut

- Hanya pesanan delivered yang dianalisis, jadi pembatalan dan pesanan yang belum selesai tidak ikut dihitung. Pendapatan dihitung dari harga produk tanpa ongkir.
- Data 2016 sangat sedikit dan data berhenti di Agustus 2018, sehingga perbandingan tahunan memakai Januari–Agustus. Pola musiman penuh belum bisa dipastikan dari satu puncak (November 2017).
- Hubungan keterlambatan dan skor ulasan bersifat asosiasi, bukan sebab-akibat. Batas segmen RFM ditentukan secara manual.

Langkah berikutnya: analisis geospasial dengan tabel geolocation, performa penjual, pengaruh metode pembayaran, dan model prediksi keterlambatan pengiriman.

## Yang Saya Pelajari

Proyek ini melatih saya mengolah data relasional dari beberapa tabel sekaligus. Saya belajar bahwa urutan penggabungan dan unit analisis (per pesanan, per item, per pelanggan) sangat menentukan benar-tidaknya angka, misalnya ulasan ganda yang bisa menggandakan pendapatan atau customer_id yang bukan identitas pelanggan sebenarnya. Saya juga belajar menerapkan segmentasi RFM untuk menerjemahkan data transaksi menjadi rekomendasi retensi.
