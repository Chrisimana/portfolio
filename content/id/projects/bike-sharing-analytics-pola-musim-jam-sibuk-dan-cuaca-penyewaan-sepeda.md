---
category: data-analysis
title: 'Bike Sharing Analytics: Pola Musim, Jam Sibuk, dan Cuaca Penyewaan Sepeda'
shortDescription: 'Analisis 731 hari data penyewaan sepeda Washington D.C. dan dashboard Streamlit: Musim Panas 2,2x Musim Dingin, jam sibuk 08:00 dan 17:00.'
subcategory: exploratory
projectType: personal
status: COMPLETED
role: Data Analyst
featured: false
featuredOrder: null
start: 2026-12-11
end: 2026-12-11
published: true
cover:
  src: /uploads/projects/bike-sharing-cover.webp
  alt: Cover proyek
technologies:
  - jupyter
  - pandas
  - streamlit
  - python
  - plotly
links:
  notebook: https://github.com/Chrisimana/bike-sharing-analysis/blob/main/Proyek_Analisis_Data.ipynb
  report: ''
  slides: ''
  other:
    - label: Demo
      url: https://chrisimana-bike-sharing-analysis.streamlit.app/
    - label: Repository github
      url: https://github.com/Chrisimana/bike-sharing-analysis
gallery:
  - src: /uploads/projects/bike-sharing-dashboard.webp
    alt: 'Halaman utama dashboard: filter tanggal dan musim, empat kartu KPI, dan grafik rata-rata penyewaan per musim'
  - src: /uploads/projects/bike-sharing-pola-jam.webp
    alt: 'Grafik pola penyewaan per jam: hari kerja memuncak pukul 08:00 dan 17:00, hari libur memuncak landai di siang hari'
  - src: /uploads/projects/bike-sharing-cuaca-suhu.webp
    alt: Grafik rata-rata penyewaan per kondisi cuaca dan scatter plot suhu terhadap penyewaan harian per musim
dataAnalysis:
  questions:
    - Bagaimana perbandingan rata-rata penyewaan harian antar musim selama 2011–2012, dan berapa besar pertumbuhannya dari 2011 ke 2012?
    - Pada jam berapa rata-rata penyewaan tertinggi, dan bagaimana polanya berbeda antara hari kerja dan hari libur/akhir pekan?
    - Pada 2012, bagaimana distribusi hari High Demand (> 5.000 sewa/hari) dibandingkan Low Demand (< 2.000 sewa/hari), dan kondisi cuaca/suhu seperti apa yang menyertainya?
  dataset:
    name: Bike Sharing Dataset (Capital Bikeshare)
    source: UCI Machine Learning Repository
    url: https://archive.ics.uci.edu/dataset/275/bike+sharing+dataset
    size: day.csv 731 baris, hour.csv 17.379 baris
    period: Jan 2011 – Des 2012
  cleaningSteps:
    - Mengecek missing value dan data duplikat di kedua tabel. Hasilnya tidak ada.
    - Mengubah kolom tanggal (dteday) dari teks menjadi datetime.
    - Mengoreksi label musim. Dokumentasi menyebut kode 1 = Spring, tetapi tanggalnya Januari–Maret, jadi label disesuaikan dengan kalender (1 = Musim Dingin, 2 = Semi, 3 = Panas, 4 = Gugur).
    - 'Memvalidasi konsistensi tabel: total penyewaan harian di day.csv cocok 100% dengan jumlah per jam di hour.csv.'
    - Mengecek outlier dengan aturan IQR (tidak ada outlier harian) dan mencatat 76 hari yang barisnya kurang dari 24 jam sebagai keterbatasan.
    - Mengembalikan suhu, kelembapan, dan kecepatan angin dari nilai ternormalisasi ke satuan asli (°C, %, km/jam).
    - Menambah label cuaca, tipe hari, dan kategori permintaan (Low < 2.000, Medium 2.000–5.000, High > 5.000 sewa/hari).
  insights:
    - title: Sangat musiman
      detail: Musim Panas rata-rata 5.644 sewa/hari dan Musim Dingin 2.604 (selisih ≈2,2x). Rata-rata harian naik 64% dari 2011 (3.406) ke 2012 (5.600), dengan kenaikan terbesar di Musim Dingin (+112%).
    - title: Dua puncak komuter
      detail: Hari kerja memuncak pukul 08:00 (≈477 sewa/jam) dan 17:00 (≈525). Hari libur naik landai dengan puncak pukul 13:00 (≈373). Total hariannya hampir sama (selisih ≈6%), yang berbeda adalah jam pemakaiannya.
    - title: Suhu paling berpengaruh
      detail: Korelasi suhu dengan penyewaan +0,63, jauh di atas kecepatan angin (−0,23) dan kelembapan (−0,10). Hari cerah rata-rata 4.877 sewa, hari hujan/salju ringan hanya 1.803.
    - title: 2012 didominasi High Demand
      detail: 251 hari (68,6%) di atas 5.000 sewa dan hanya 15 hari (4,1%) Low Demand. Hari Low Demand rata-rata bersuhu ≈11 °C dan sebagian besar berkabut atau hujan.
  recommendations:
    - Tim operasional menyiapkan stok sepeda di titik komuter sebelum pukul 07:00 dan 16:00 pada hari kerja.
    - Tim armada menjadwalkan servis besar pada Musim Dingin, saat permintaan paling rendah.
    - Tim marketing memberi insentif (diskon atau paket langganan) pada Musim Dingin dan hari berkabut/hujan untuk mengangkat hari Low Demand.
    - Tim produk menguji paket day pass rekreasi akhir pekan untuk pengguna casual, yang porsinya terbesar di Musim Semi dan Musim Panas.
seo: null
---

## Latar Belakang

Proyek akhir kelas Belajar Fundamental Analisis Data di Coding Camp powered by DBS Foundation x Dicoding. Sebuah layanan bike sharing ingin tahu kapan, di musim apa, dan dalam cuaca seperti apa sepeda paling banyak disewa, supaya distribusi armada, jadwal perawatan, dan promosi bisa direncanakan lebih tepat. Data yang dipakai adalah penyewaan sepeda Capital Bikeshare di Washington D.C. selama 2011–2012.

## EDA

Analisis dikerjakan di Jupyter Notebook dengan pandas dan NumPy, lalu divisualisasikan dengan Matplotlib dan Seaborn. Data dikelompokkan per musim, tahun, jam, tipe hari, dan kondisi cuaca. Hubungan suhu, kelembapan, dan kecepatan angin dengan jumlah penyewaan diukur dengan korelasi. Hari-hari juga dikelompokkan secara manual (manual grouping) menjadi Low, Medium, dan High Demand.

Salah satu temuan penting justru muncul saat assessing data: label musim di dokumentasi dataset tidak sesuai dengan tanggalnya. Kalau label itu dipakai mentah-mentah, kesimpulannya terbalik, misalnya "Spring" tampak sebagai musim paling sepi padahal yang sepi adalah Januari–Maret.

## Dashboard

Hasil analisis disajikan dalam dashboard Streamlit dengan grafik Plotly. Fiturnya:

- Filter rentang tanggal dan musim yang berlaku untuk seluruh grafik dan angka.
- Kartu KPI: total penyewaan, rata-rata harian, puncak harian, dan pertumbuhan 2012 vs 2011.
- Tren per musim (rata-rata, 2011 vs 2012, casual vs registered).
- Pola jam sibuk hari kerja vs hari libur.
- Pengaruh cuaca dan suhu, disertai garis tren.
- Segmentasi hari berdasarkan tingkat permintaan.
- Teks insight yang ikut berubah mengikuti filter.

## Keterbatasan & Langkah Lanjut

- Data hanya mencakup dua tahun di satu kota, jadi pola musiman dan pertumbuhannya belum tentu berlaku di tempat atau periode lain.
- Jam tanpa penyewaan tidak tercatat di hour.csv, sehingga rata-rata per jam pada jam sepi bisa sedikit terlalu tinggi.
- Korelasi menunjukkan keterkaitan, bukan sebab-akibat. Pertumbuhan jumlah pengguna dari tahun ke tahun juga ikut berperan.

Langkah berikutnya: membangun model prediksi permintaan (misalnya regresi atau gradient boosting) dengan evaluasi RMSE/R², lalu membandingkannya dengan baseline musiman sederhana.

## Yang Saya Pelajari

Proyek ini melatih saya menjalankan alur analisis data secara utuh, dari merumuskan pertanyaan bisnis, data wrangling, EDA, sampai menyajikan hasilnya dalam dashboard interaktif. Pelajaran terbesarnya adalah tidak langsung percaya pada dokumentasi dataset: memeriksa label musim terhadap tanggalnya mencegah kesimpulan yang keliru.
