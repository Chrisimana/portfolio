---
category: data-science
title: 'Credit Risk & Loan Default Prediction: Prediksi Gagal Bayar dan Kebijakan Kredit Berbasis Laba'
shortDescription: Model XGBoost (ROC-AUC 0,953) yang memprediksi probabilitas gagal bayar lalu mengubahnya menjadi keputusan kredit berbasis laba, dengan SHAP dan demo Streamlit.
subcategory: machine-learning
projectType: personal
status: COMPLETED
role: Data Scientist
featured: false
featuredOrder: null
start: 2026-12-10
end: 2026-12-10
published: true
cover:
  src: /uploads/projects/credit-risk-cover.webp
  alt: 'Cover proyek: aplikasi Credit Risk Predictor di jendela browser dan ponsel, kartu metrik model, dan penurunan bad rate'
technologies:
  - jupyter
  - optuna
  - pandas
  - python
  - scikit-learn
  - shap
  - streamlit
  - xgboost
links:
  notebook: https://github.com/Chrisimana/credit-risk-loan-default-prediction/blob/main/Credit_Risk_Loan_Default.ipynb
  model: ''
  demo: https://chrisimana-credit-risk-loan-default-prediction.streamlit.app/
  paper: ''
  other:
    - label: Repository github
      url: https://github.com/Chrisimana/credit-risk-loan-default-prediction
gallery:
  - src: /uploads/projects/credit-risk-form-pemohon.webp
    alt: 'Halaman utama Credit Risk Predictor: panel metrik model dan asumsi ekonomi, tombol contoh pemohon, dan form profil peminjam serta pinjaman'
  - src: /uploads/projects/credit-risk-hasil-ditolak.webp
    alt: 'Hasil pemohon berisiko tinggi: PD 100%, PD titik impas 20,5%, ekspektasi laba negatif, keputusan ditolak, dan grafik faktor pengaruh SHAP'
  - src: /uploads/projects/credit-risk-hasil-disetujui.webp
    alt: 'Hasil pemohon berisiko rendah: PD 0,7%, PD titik impas 11,1%, ekspektasi laba 563 USD, keputusan disetujui, dan grafik faktor pengaruh SHAP'
dataScience:
  problemStatement: 'Pemberi pinjaman harus memutuskan setiap permohonan: menyetujui peminjam yang gagal bayar menimbulkan kerugian pokok, sedangkan menolak peminjam yang lancar menghilangkan pendapatan bunga. Proyek ini membangun model yang memprediksi probabilitas gagal bayar (PD) yang terkalibrasi untuk setiap pemohon, mengubahnya menjadi keputusan persetujuan yang memaksimalkan ekspektasi laba, menjelaskan alasan tiap prediksi dengan SHAP, dan menguji apakah hasilnya dapat dipercaya.'
  taskType: classification
  dataset:
    name: Credit Risk Dataset
    source: Kaggle
    url: https://www.kaggle.com/datasets/laotse/credit-risk-dataset
    size: 32.580 baris, 12 kolom (32.409 setelah dibersihkan)
  preprocessing:
    - Menghapus 165 baris duplikat dan 6 baris dengan nilai mustahil (usia di atas 100 tahun, masa kerja di atas 60 tahun, atau mulai bekerja sebelum usia 14), menyisakan 32.409 baris.
    - 'Memeriksa pola nilai kosong: baris tanpa person_emp_length punya default rate 31,7% (vs 21,6%), jadi "kosong" ikut dijadikan informasi.'
    - Mengisi nilai kosong loan_int_rate dan person_emp_length dengan median di dalam pipeline, ditambah kolom penanda "kosong".
    - 'Membuat fitur turunan: log_income, grade_num (A=1 sampai G=7), emp_to_age, hist_to_age, dan loan_percent_income yang dihitung ulang agar presisi.'
    - Membagi data 80% training dan 20% test secara berstrata sebelum preprocessing; test set tidak dipakai untuk memilih model, parameter, maupun cutoff.
    - Menyatukan imputasi, scaling, one-hot encoding, dan model dalam satu Pipeline scikit-learn untuk mencegah data leakage.
    - 'Tidak memakai pembobotan kelas atau SMOTE, karena menggeser probabilitas: log loss XGBoost naik dari 0,203 ke 0,264 tanpa menambah ROC-AUC.'
  models:
    - name: Logistic Regression
      notes: Baseline yang mudah dijelaskan. ROC-AUC CV 0,870, log loss 0,345.
    - name: Decision Tree (depth 3)
      notes: Tolok ukur aturan sederhana. ROC-AUC 0,853; pemisahan pertama di beban pinjaman 30%.
    - name: Random Forest
      notes: Ensemble bagging. ROC-AUC CV 0,928.
    - name: LightGBM
      notes: Baseline terbaik (ROC-AUC CV 0,944), selisih tipis dengan XGBoost.
    - name: XGBoost (tuned Optuna)
      notes: '25 trial Optuna dengan target log loss: 0,203 -> 0,191 (CV). Dipilih karena mendukung kontribusi SHAP langsung di aplikasi.'
  selectedModel: XGBoost (tuned Optuna)
  metrics:
    - name: ROC-AUC
      value: '0.953'
      description: 'Kemampuan memeringkat peminjam gagal bayar di atas yang lancar (Logistic Regression: 0,870).'
    - name: Gini
      value: '0.907'
      description: Ukuran standar industri kredit (2 × AUC − 1).
    - name: KS
      value: '0.767'
      description: Pemisahan maksimum distribusi skor peminjam lancar dan gagal bayar.
    - name: PR-AUC
      value: '0.912'
      description: Kinerja pada kelas minoritas (gagal bayar).
    - name: Brier score
      value: '0.050'
      description: Kualitas probabilitas; makin kecil makin baik. Log loss test 0,181.
    - name: Laba kebijakan
      value: 3.30 jt USD
      description: Kebijakan titik impas per pinjaman, bad rate turun dari 21,9% ke 4,0% (asumsi LGD 60%).
  resultImages:
    - src: /uploads/projects/credit-risk-evaluasi-roc-pr-ks.webp
      alt: Kurva ROC, Precision-Recall, dan KS model XGBoost dibanding Logistic Regression pada test set
    - src: /uploads/projects/credit-risk-kalibrasi.webp
      alt: Kurva kalibrasi yang mengikuti garis diagonal dan histogram PD prediksi menurut hasil aktual
    - src: /uploads/projects/credit-risk-kebijakan-laba.webp
      alt: Perbandingan total laba empat kebijakan persetujuan kredit pada test set
    - src: /uploads/projects/credit-risk-shap-summary.webp
      alt: 'Grafik ringkasan SHAP: dampak tiap fitur terhadap prediksi gagal bayar'
    - src: /uploads/projects/credit-risk-uji-kewajaran.webp
      alt: Heatmap default rate per status tempat tinggal dan beban pinjaman, dengan dua sel penyewa bernilai 100%
  deployment: Pipeline lengkap (preprocessing + XGBoost) disimpan sebagai file joblib bersama meta.json (skema input, asumsi kebijakan, metrik test), lalu dimuat aplikasi Streamlit yang di-deploy di Streamlit Community Cloud. Pengguna mengisi data pemohon atau memakai contoh, lalu aplikasi menampilkan PD, PD titik impas, ekspektasi laba, keputusan disetujui atau ditolak, dan 8 faktor SHAP terbesar. Asumsi LGD dan lama bunga bisa diubah di sidebar. Versi library disematkan agar model bisa dimuat.
seo: null
---

## Latar Belakang

Bank, koperasi, dan fintech setiap hari memutuskan apakah sebuah permohonan pinjaman disetujui. Keputusan yang baik membutuhkan estimasi yang andal tentang seberapa besar kemungkinan peminjam gagal bayar. Yang membedakan proyek ini dari klasifikasi biasa: angka probabilitasnya sendiri dipakai untuk menghitung ekspektasi laba dan rugi. Karena itu kalibrasi probabilitas sama pentingnya dengan kemampuan memeringkat, dan tuning dioptimalkan untuk log loss, bukan akurasi.

## EDA dan Uji Kewajaran Data

- Grade pinjaman adalah pembeda terkuat: default rate naik dari 10% (A) ke 98% (G), dengan lonjakan tajam dari C (21%) ke D (59%).
- Beban pinjaman melompat, bukan naik bertahap: 22% pada rasio 20–30% pendapatan, lalu 69% pada 30–40%.
- Penyewa (32%) jauh lebih berisiko daripada pemilik rumah (7%), sedangkan usia hampir tidak berpengaruh.

Uji kewajaran menemukan pola yang terlalu rapi: seluruh 2.339 penyewa dengan beban pinjaman di atas 30% pendapatan berstatus gagal bayar, tanpa satu pun pengecualian. Pola setegas ini hampir mustahil pada data kredit nyata, sehingga dataset kemungkinan sintetis. Hasil proyek ini dibaca sebagai demonstrasi metode, bukan tolok ukur performa produksi.

## Kebijakan Persetujuan Kredit

PD diubah menjadi keputusan dengan membandingkan ekspektasi laba dan rugi tiap pinjaman. Pinjaman disetujui selama PD ≤ rH / (rH + LGD), dengan r suku bunga, H lama bunga, dan LGD bagian pokok yang hilang saat gagal bayar. Batas ini berbeda untuk tiap pinjaman, karena pinjaman berbunga tinggi dapat menanggung PD yang lebih tinggi.

| Kebijakan | Persetujuan | Bad rate | Total laba |
|---|---|---|---|
| Setujui semua | 100% | 21,9% | -4,32 juta USD |
| Cutoff PD tetap (21%) | 76,1% | 4,7% | 3,25 juta USD |
| **Titik impas per pinjaman** | 72,0% | **4,0%** | **3,30 juta USD** |
| Oracle (batas atas hipotetis) | 78,1% | 0% | 5,00 juta USD |

Asumsi yang dipakai (LGD 60%, bunga 1 tahun) bersifat ilustratif karena dataset tidak memuat tenor dan nilai pemulihan. Analisis sensitivitas pada 15 kombinasi LGD (30–90%) dan lama bunga (1–3 tahun) menunjukkan kebijakan titik impas selalu unggul atas "setujui semua".

## Interpretasi dan Kepercayaan Model

- **SHAP:** pendorong terkuat adalah grade pinjaman, beban pinjaman, pendapatan, status tempat tinggal, dan suku bunga. Kontribusi beban pinjaman berbentuk "tebing" di 30%, sesuai dengan aturan ambang pada data.
- **Uji ablasi:** tanpa `loan_grade` dan `loan_int_rate` (penilaian internal pemberi pinjaman), ROC-AUC turun 0,045 tetapi model tetap kuat. Tanpa usia, performa praktis tidak berubah, sehingga atribut sensitif ini bisa dikeluarkan.
- **Kalibrasi dan desil:** PD prediksi mengikuti garis diagonal, dan dua desil risiko teratas menangkap 79,9% seluruh gagal bayar.
- **Keadilan:** perbedaan tingkat persetujuan antar-kelompok usia dan status tempat tinggal sejalan dengan perbedaan risiko aktual. Pemeriksaan ini bersifat deskriptif.

## Kesimpulan & Pengembangan

XGBoost hasil tuning mencapai ROC-AUC 0,953 dengan probabilitas yang terkalibrasi baik, dan kebijakan titik impas per pinjaman menurunkan bad rate dari 21,9% menjadi 4,0%.

Keterbatasan: indikasi data sintetis, bias seleksi karena data hanya memuat pinjaman yang pernah disetujui (reject inference), tidak ada tenor dan nilai pemulihan, serta tidak ada dimensi waktu sehingga validasi out-of-time tidak bisa dilakukan.

Pengembangan lanjutan: scorecard tradisional (WoE dan binning) sebagai pembanding, estimasi LGD dan EAD untuk expected loss penuh, interval kepercayaan metrik dengan bootstrap, serta reject inference dan validasi out-of-time bila data bertanggal tersedia.

## Yang Saya Pelajari

Proyek ini mengajarkan bahwa model kredit dinilai dari keputusan yang dihasilkannya, bukan dari akurasinya. Saya belajar menjaga kualitas probabilitas (kalibrasi, log loss, menghindari pembobotan kelas), menerjemahkan PD menjadi kebijakan berbasis laba, dan bersikap kritis terhadap hasil yang terlalu bagus dengan menguji kewajaran data sebelum mempercayai metriknya.
