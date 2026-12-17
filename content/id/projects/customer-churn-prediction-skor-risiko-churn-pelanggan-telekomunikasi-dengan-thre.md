---
category: data-science
title: 'Customer Churn Prediction: Skor Risiko Churn Pelanggan Telekomunikasi dengan Threshold Berbasis Biaya'
shortDescription: Model XGBoost yang memberi skor risiko churn pelanggan telekomunikasi, threshold dari biaya bisnis, alasan tiap skor dengan SHAP, dan demo Streamlit.
subcategory: machine-learning
projectType: personal
status: COMPLETED
role: Data Scientist
featured: false
featuredOrder: null
start: 2026-12-11
end: 2026-12-11
published: true
cover:
  src: /uploads/projects/churn-cover.webp
  alt: 'Cover proyek: form Customer Churn Predictor di jendela browser, hasil risiko tinggi di ponsel, dan kartu jumlah churner terdeteksi'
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
  notebook: https://github.com/Chrisimana/customer-churn-prediction/blob/main/Customer_Churn_Prediction.ipynb
  model: ''
  demo: https://chrisimana-customer-churn-prediction.streamlit.app/
  paper: ''
  other:
    - label: Repository GitHub
      url: https://github.com/Chrisimana/customer-churn-prediction
gallery:
  - src: /uploads/projects/churn-form-pelanggan.webp
    alt: 'Halaman utama Customer Churn Predictor: metrik model di sidebar, tombol contoh pelanggan, dan form profil, layanan, serta kontrak'
  - src: /uploads/projects/churn-hasil-risiko-tinggi.webp
    alt: 'Hasil pelanggan berisiko tinggi: skor churn 88,3%, label prioritas retensi, dan grafik faktor pengaruh SHAP'
  - src: /uploads/projects/churn-hasil-risiko-rendah.webp
    alt: 'Hasil pelanggan berisiko rendah: skor churn 4,5%, label tidak perlu diprioritaskan, dan grafik faktor pengaruh SHAP'
dataScience:
  problemStatement: Perusahaan telekomunikasi kehilangan pendapatan berulang setiap kali pelanggan berhenti berlangganan, padahal tim retensi tidak mungkin menghubungi semua pelanggan. Proyek ini membangun model yang memberi skor risiko churn untuk setiap pelanggan, menentukan pelanggan mana yang layak dihubungi berdasarkan biaya intervensi dan biaya kehilangan pelanggan, serta menjelaskan alasan di balik tiap skor dengan SHAP agar hasilnya bisa ditindaklanjuti.
  taskType: classification
  dataset:
    name: IBM Telco Customer Churn
    source: IBM
    url: https://github.com/IBM/telco-customer-churn-on-icp4d
    size: 7043 line, 21 column (26.5% churn)
  preprocessing:
    - 'Memeriksa kualitas data: tidak ada duplikat, dan 11 nilai kosong TotalCharges (berupa spasi) diisi 0 karena seluruhnya pelanggan baru dengan tenure 0.'
    - 'Membuat fitur turunan: n_services (jumlah layanan aktif), has_internet, avg_charge_per_month (TotalCharges / tenure), dan tenure_group (0-6, 7-12, 13-24, 25-48, 49-72 bulan).'
    - Membagi data 80% training dan 20% test secara berstrata; test set tidak dipakai untuk memilih model maupun threshold.
    - Menyatukan scaling, one-hot encoding, dan model dalam satu Pipeline scikit-learn agar tidak terjadi data leakage.
    - Membandingkan penanganan kelas tidak seimbang (tanpa penanganan, pembobotan kelas, SMOTE di dalam pipeline); pembobotan kelas dipilih karena setara SMOTE tanpa membuat data sintetis.
    - Memilih threshold 0,60 dari biaya bisnis ilustratif (biaya churn 500, biaya penawaran 50, keberhasilan retensi 30%) memakai prediksi out-of-fold pada data training.
  models:
    - name: Logistic Regression
      notes: 'Baseline yang hampir setara XGBoost: PR-AUC 0,662, ROC-AUC 0,847.'
    - name: Random Forest
      notes: 'Paling lemah pada data ini: PR-AUC 0,622.'
    - name: LightGBM
      notes: PR-AUC 0,649, ROC-AUC 0,840.
    - name: XGBoost (tuned Optuna)
      notes: 'scale_pos_weight dan 30 trial Optuna dengan target PR-AUC: 0,660 -> 0,670 (CV). Dipilih karena mendukung kontribusi SHAP langsung di aplikasi.'
  selectedModel: XGBoost (tuned Optuna)
  metrics:
    - name: ROC-AUC
      value: '0.849'
      description: Kualitas pemeringkatan pelanggan churn di atas yang bertahan, pada semua threshold.
    - name: PR-AUC
      value: '0.664'
      description: Metrik utama untuk data tidak seimbang; acuan acak hanya 0,265.
    - name: Recall
      value: 71.7%
      description: 268 dari 374 churner di test set terdeteksi pada threshold 0,60.
    - name: Precision
      value: 56.8%
      description: Dari pelanggan yang ditandai berisiko, 56,8% benar-benar churn.
    - name: F1-score
      value: '0.634'
      description: Keseimbangan recall dan precision pada threshold 0,60.
  resultImages:
    - src: /uploads/projects/churn-evaluasi-roc-pr-confusion.webp
      alt: Kurva ROC, kurva Precision-Recall, dan confusion matrix model akhir pada threshold 0,60
    - src: /uploads/projects/churn-pemilihan-threshold.webp
      alt: Precision, recall, F1, dan total biaya bisnis menurut threshold, dengan threshold terpilih 0,60
    - src: /uploads/projects/churn-shap-summary.webp
      alt: 'Grafik ringkasan SHAP: dampak tiap fitur terhadap prediksi churn'
    - src: /uploads/projects/churn-segmen-risiko.webp
      alt: 'Churn rate aktual per segmen risiko: rendah 5%, sedang 24%, tinggi 57%'
    - src: /uploads/projects/churn-sensitivitas-biaya.webp
      alt: Heatmap penghematan program retensi menurut biaya penawaran dan tingkat keberhasilan retensi
  deployment: Pipeline lengkap (preprocessing + XGBoost) disimpan sebagai file joblib bersama meta.json (threshold, skema input, metrik test), lalu dimuat aplikasi Streamlit yang di-deploy di Streamlit Community Cloud. Pengguna mengisi profil, layanan, serta kontrak dan tagihan pelanggan atau memakai contoh, lalu aplikasi menampilkan skor risiko churn, label risiko tinggi atau rendah, dan 8 faktor SHAP terbesar. Versi library disematkan agar model bisa dimuat.
seo: null
---

## Latar Belakang

Pada bisnis berlangganan seperti telekomunikasi, churn langsung mengurangi pendapatan berulang, dan mendapatkan pelanggan baru umumnya lebih mahal daripada mempertahankan pelanggan lama. Perusahaan perlu mengenali pelanggan yang berisiko pergi sebelum mereka pergi, lalu menawarkan intervensi seperti diskon, peningkatan kontrak, atau bantuan teknis. Karena hanya sekitar satu dari empat pelanggan yang churn, akurasi tidak informatif: model yang selalu menjawab "tidak churn" sudah mencapai akurasi ±73%. Karena itu PR-AUC dipakai sebagai metrik utama.

## EDA

- Jenis kontrak adalah pembeda terkuat: churn rate kontrak bulanan 43%, kontrak satu tahun 11%, dan dua tahun 3%.
- Pembayaran electronic check churn 45%, sekitar 2-3 kali metode lain (15-19%).
- Internet fiber optic churn 42%, dibanding DSL 19% dan tanpa internet 7%.
- Pelanggan tanpa OnlineSecurity atau TechSupport churn sekitar 42%, dibanding 15% bagi yang memilikinya.
- Churn terkonsentrasi pada beberapa bulan pertama berlangganan.

Seluruh pola ini adalah asosiasi, bukan sebab-akibat.

## Threshold Berbasis Biaya

Threshold 0,5 hanyalah konvensi. Churner yang terlewat berarti kehilangan pelanggan, sedangkan pelanggan aman yang dihubungi membuang biaya penawaran. Total biaya dihitung untuk setiap threshold memakai prediksi out-of-fold pada data training, lalu threshold dengan biaya terendah (0,60) dipilih. Kurva biaya relatif datar di sekitar titik minimum, jadi hasilnya tidak rapuh terhadap pergeseran kecil threshold.

Pembobotan kelas menaikkan recall dari ±0,52 menjadi ±0,78 dengan PR-AUC yang hampir tidak berubah. Konsekuensinya, keluaran model dibaca sebagai skor risiko untuk pemeringkatan, bukan probabilitas churn yang terkalibrasi.

## Interpretasi Model

SHAP menunjukkan kontrak bulanan sebagai pendorong churn terkuat, disusul tenure yang pendek, tidak memiliki OnlineSecurity atau TechSupport, internet fiber optic, dan pembayaran electronic check. Kontribusi tenure positif pada sekitar 12-15 bulan pertama, lalu berubah menjadi faktor pelindung. Hasil ini sejalan dengan pola EDA, sehingga model tidak memanfaatkan pola yang janggal.

## Dampak Bisnis dan Rekomendasi

Skor model dikelompokkan menjadi tiga segmen. Churn rate aktual segmen Tinggi (57%) sekitar 12 kali segmen Rendah (5%), dan segmen ini didominasi pelanggan baru dengan tagihan lebih besar.

| Strategi | Pelanggan dihubungi | Total biaya | Penghematan |
|---|---|---|---|
| Tanpa intervensi | 0 | 187.000 | 0% |
| Hubungi semua pelanggan | 1.409 | 201.350 | -8% |
| **Berdasarkan skor model** | 472 | **170.400** | **9%** |

Angka biaya bersifat ilustratif. Analisis sensitivitas menunjukkan program hanya menguntungkan bila keberhasilan retensi cukup tinggi dibanding biaya penawaran, jadi angka keberhasilan retensi perlu diukur dulu lewat uji coba kecil (A/B test).

Rekomendasi yang perlu diuji:

1. Prioritaskan segmen risiko tinggi, terutama pelanggan kontrak bulanan di tahun pertama, dengan insentif beralih ke kontrak 1-2 tahun.
2. Perkuat onboarding dan pemantauan kepuasan pada bulan-bulan awal berlangganan.
3. Uji paket percobaan atau bundling OnlineSecurity dan TechSupport.
4. Dorong peralihan dari electronic check ke pembayaran otomatis.
5. Selidiki penyebab churn tinggi pada pelanggan fiber optic (harga, kualitas, atau persaingan).

## Kesimpulan & Pengembangan

XGBoost hasil tuning mencapai ROC-AUC 0,849 dan PR-AUC 0,664 pada test set, dengan recall 71,7% dan precision 56,8% pada threshold 0,60. Logistic Regression hampir setara, sehingga nilai tambah utama proyek ini ada pada penetapan threshold berbasis biaya, penanganan ketidakseimbangan kelas, dan interpretasi, bukan pada kompleksitas algoritma.

Keterbatasan: data sampel fiktif tanpa dimensi waktu (model tidak memprediksi kapan pelanggan churn), asumsi biaya ilustratif, skor belum terkalibrasi, hubungan yang ditemukan bersifat asosiasi, dan model masih memakai atribut sensitif (`gender`, `SeniorCitizen`) yang perlu ditinjau dari sisi fairness.

Pengembangan lanjutan: kalibrasi probabilitas, analisis kurva lift/gain, uplift modeling untuk menargetkan pelanggan yang benar-benar terpengaruh intervensi, serta analisis survival untuk memprediksi waktu churn.

## Yang Saya Pelajari

Proyek ini mengajarkan bahwa pada data tidak seimbang, metrik dan threshold yang tepat lebih menentukan daripada algoritma yang rumit. Saya belajar memilih threshold dari biaya bisnis, membandingkan model secara jujur mulai dari yang paling sederhana, dan memakai SHAP agar skor risiko bisa diterjemahkan menjadi tindakan retensi yang konkret.
