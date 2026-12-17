---
category: data-analysis
title: 'Air Quality Beijing: Pola Musim, Jam, Stasiun, dan Cuaca Polusi PM2.5'
shortDescription: 'Analisis PM2.5 di 12 stasiun Beijing (2013–2017) dan dashboard Streamlit: musim dingin paling tercemar, puncak pukul 22:00, dan angin lemah memperburuk udara.'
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
  src: /uploads/projects/air-quality-cover.webp
  alt: 'Cover proyek: dashboard Air Quality Beijing di laptop dan grafik rata-rata PM2.5 per jam'
technologies:
  - jupyter
  - pandas
  - python
  - streamlit
  - plotly
links:
  notebook: https://github.com/Chrisimana/air-quality-analysis/blob/main/Proyek_Analisis_Data.ipynb
  report: ''
  slides: ''
  other:
    - label: Demo
      url: https://chrisimana-air-quality-analysis.streamlit.app/
    - label: Repository github
      url: https://github.com/Chrisimana/air-quality-analysis
gallery:
  - src: /uploads/projects/air-quality-dashboard.webp
    alt: 'Halaman utama dashboard: filter tanggal, stasiun, dan musim, tiga kartu KPI, serta grafik PM2.5 per musim dan tahun'
  - src: /uploads/projects/air-quality-pola-jam.webp
    alt: 'Grafik rata-rata PM2.5 per jam: terendah sekitar pukul 07:00 dan memuncak pada malam hari sekitar pukul 22:00'
  - src: /uploads/projects/air-quality-kategori-cuaca.webp
    alt: Jumlah hari-stasiun per kategori udara Baik, Sedang, Buruk dan boxplot kecepatan angin per kategori
dataAnalysis:
  questions:
    - Bagaimana perbandingan rata-rata PM2.5 antar musim, dan bagaimana perubahannya pada tahun penuh 2014–2016?
    - Pada jam berapa dan di stasiun mana rata-rata PM2.5 tertinggi dan terendah selama 2013–2017?
    - Pada 2016, berapa proporsi hari-stasiun berkategori Baik, Sedang, dan Buruk, dan cuaca apa yang menyertainya?
  dataset:
    name: Beijing Multi-Site Air Quality Data (PRSA)
    source: UCI Machine Learning Repository
    url: https://archive.ics.uci.edu/dataset/501/beijing+multi+site+air+quality+data
    size: 12 stasiun, 420.768 baris data per jam
    period: Mar 2013 – Feb 2017
  cleaningSteps:
    - Menggabungkan 12 file CSV (satu per stasiun) dengan struktur yang sama menjadi 420.768 baris data per jam.
    - Mengecek duplikat (tidak ada) dan missing value pada polutan dan cuaca (paling banyak CO, 20.701 baris).
    - Menyatukan kolom year, month, day, dan hour menjadi satu kolom datetime, lalu mengurutkan data per stasiun.
    - Mengisi celah pendek dengan interpolasi per stasiun, maksimal 6 jam berurutan. Missing PM2.5 turun dari 8.739 menjadi 3.354, dan celah yang lebih panjang dibiarkan kosong.
    - Mempertahankan nilai ekstrem (PM2.5 sampai 999) karena episode polusi berat memang bisa terjadi.
    - 'Membuat label musim (belahan bumi utara), tabel rata-rata harian per stasiun, dan kategori PM2.5: Baik ≤ 35, Sedang ≤ 75, Buruk > 75 µg/m³.'
  insights:
    - title: Musim dingin paling tercemar
      detail: Rata-rata PM2.5 musim dingin ≈96 µg/m³, sekitar 1,5x musim panas (≈65). Rata-rata tahunan turun ≈17%, dari 86 (2014) menjadi 72 (2016).
    - title: Polusi memuncak di malam hari
      detail: PM2.5 tertinggi sekitar pukul 22:00 (≈89 µg/m³) dan terendah sekitar 07:00 (≈73).
    - title: Stasiun kota lebih tercemar
      detail: Dongsi tertinggi (≈86 µg/m³), sedangkan Dingling (≈67), Huairou, dan Changping yang berada di pinggiran utara paling rendah.
    - title: Angin lemah, udara buruk
      detail: Pada 2016, 36% hari-stasiun berkategori Buruk, 34,5% Baik, dan 29,6% Sedang. Angin rata-rata hari Buruk ≈1,5 m/s, sedangkan hari Baik ≈2,3 m/s.
  recommendations:
    - Pemerintah kota memperketat pengendalian emisi menjelang dan selama musim dingin.
    - Dinas lingkungan mengeluarkan imbauan membatasi aktivitas luar ruang pada malam hari saat polusi tinggi.
    - Dinas lingkungan memprioritaskan pemantauan dan intervensi di stasiun dengan rata-rata PM2.5 tertinggi, seperti Dongsi.
    - Prakiraan angin lemah dipakai sebagai sinyal peringatan dini polusi.
seo: null
---

## Latar Belakang

PM2.5 adalah partikel halus di udara yang menjadi salah satu ukuran utama kualitas udara. Proyek ini memosisikan diri sebagai pengelola lingkungan kota Beijing yang ingin tahu kapan, di mana, dan dalam cuaca seperti apa polusi PM2.5 memburuk, supaya pengendalian emisi dan peringatan ke warga bisa diarahkan ke waktu dan lokasi yang tepat. Data yang dipakai adalah pengukuran per jam dari 12 stasiun pemantau di Beijing selama Maret 2013 – Februari 2017.

## EDA

Analisis dikerjakan di Jupyter Notebook dengan pandas dan NumPy, lalu divisualisasikan dengan Matplotlib dan Seaborn. PM2.5 dibandingkan per musim, per tahun penuh (2014–2016, karena 2013 dan 2017 tidak lengkap), per jam, dan per stasiun. Pada data harian, PM2.5 berkorelasi kuat dengan CO (0,83) dan NO2 (0,72), serta negatif dengan kecepatan angin (sekitar −0,4). Hari-stasiun juga dikelompokkan secara manual menjadi Baik, Sedang, dan Buruk untuk melihat kondisi cuaca di tiap kategori.

## Dashboard

Hasil analisis disajikan dalam dashboard Streamlit dengan grafik Plotly. Fiturnya:

- Filter rentang tanggal, stasiun, dan musim.
- Kartu KPI: rata-rata PM2.5, puncak rata-rata harian, dan persentase hari-stasiun Buruk.
- Tren PM2.5 per musim dan per tahun.
- Pola PM2.5 per jam dan perbandingan antar stasiun.
- Jumlah hari per kategori udara, sebaran kecepatan angin, dan rata-rata cuaca per kategori.

## Keterbatasan & Langkah Lanjut

- 2013 dan 2017 bukan tahun penuh, jadi perbandingan tahunan hanya memakai 2014–2016.
- Celah data yang lebih dari 6 jam tidak diisi, sehingga sebagian hari dihitung dari jam yang tercatat saja.
- Batas kategori Baik, Sedang, dan Buruk ditentukan secara manual, dan hubungan angin dengan PM2.5 bersifat korelasi, bukan sebab-akibat.

Langkah berikutnya: memodelkan prakiraan PM2.5 dari variabel cuaca, dan menambahkan arah angin untuk melihat dari mana polusi datang.

## Yang Saya Pelajari

Proyek ini melatih saya mengolah data deret waktu dari banyak sumber sekaligus: menggabungkan 12 file, memilih cara menangani missing value tanpa mengarang data (interpolasi dibatasi 6 jam), dan memilih periode pembanding yang adil saat ada tahun yang tidak lengkap.
