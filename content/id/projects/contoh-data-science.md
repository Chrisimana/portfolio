---
title: Contoh — Prediksi Churn Pelanggan
shortDescription: "Entri contoh bidang Data Science: model klasifikasi untuk memprediksi pelanggan yang akan berhenti."
category: data-science
subcategory: machine-learning
projectType: competition
status: COMPLETED
role: Data Scientist
featured: false
start: 2025-04-07
end: 2025-05-16
published: true
cover:
  src: /uploads/projects/contoh-data-science/cover.webp
  alt: Gambar sampul contoh proyek Data Science
technologies: [python, pandas, scikit-learn, jupyter]
links:
  notebook: https://www.kaggle.com
  model: https://huggingface.co
  demo: https://example.com/demo
dataScience:
  problemStatement: "Contoh: memprediksi pelanggan yang berisiko berhenti berlangganan agar tim bisa menawarkan promo lebih awal."
  taskType: classification
  dataset:
    name: Telco Customer Churn
    source: Kaggle
    url: https://www.kaggle.com
    size: 7.043 baris, 21 kolom
  preprocessing:
    - One-hot encoding untuk kolom kategori
    - Penyeimbangan kelas dengan SMOTE
  models:
    - name: Logistic Regression
      notes: Baseline
    - name: Random Forest
    - name: XGBoost
      notes: Terbaik pada data validasi
  selectedModel: XGBoost
  metrics:
    - name: Accuracy
      value: 0,86
    - name: F1-score
      value: 0,79
      description: Kelas churn
    - name: ROC-AUC
      value: 0,91
  resultImages:
    - src: /uploads/projects/contoh-data-science/confusion-matrix.webp
      alt: Confusion matrix contoh model
    - src: /uploads/projects/contoh-data-science/kurva-roc.webp
      alt: Kurva ROC contoh model
  deployment: "Contoh: aplikasi Streamlit untuk memprediksi satu pelanggan."
---

## Latar Belakang

Ini entri contoh. Ganti setiap bagian dengan cerita proyekmu, atau hapus entri ini.

## Problem Statement

Ini entri contoh. Ganti setiap bagian dengan cerita proyekmu, atau hapus entri ini.

## Dataset

Ini entri contoh. Ganti setiap bagian dengan cerita proyekmu, atau hapus entri ini.

## Preprocessing

Ini entri contoh. Ganti setiap bagian dengan cerita proyekmu, atau hapus entri ini.

## Modeling

Ini entri contoh. Ganti setiap bagian dengan cerita proyekmu, atau hapus entri ini.

## Evaluasi

Ini entri contoh. Ganti setiap bagian dengan cerita proyekmu, atau hapus entri ini.

## Kesimpulan & Pengembangan

Ini entri contoh. Ganti setiap bagian dengan cerita proyekmu, atau hapus entri ini.
