---
title: Contoh — Dashboard Kinerja Penjualan
shortDescription: "Entri contoh bidang Business Intelligence: dashboard KPI penjualan untuk manajer wilayah."
category: business-intelligence
subcategory: dashboard
projectType: internship
status: COMPLETED
role: Business Intelligence Analyst
featured: false
start: 2025-06-02
end: 2025-08-29
published: true
cover:
  src: /uploads/projects/contoh-business-intelligence/cover.webp
  alt: Gambar sampul contoh dashboard Business Intelligence
technologies: [power-bi, postgresql]
links:
  dashboard: https://app.powerbi.com
businessIntelligence:
  stakeholders:
    - Manajer wilayah
    - Tim penjualan
  kpis:
    - name: Pendapatan bulanan
      description: Dibandingkan dengan target
    - name: Rata-rata nilai pesanan
    - name: Tingkat retensi pelanggan
  dataSources: Data dari database PostgreSQL dan file Excel target, diproses dengan Power Query setiap hari.
  dataModel: Star schema dengan satu tabel fakta penjualan dan dimensi waktu, produk, serta wilayah.
  dataModelDiagram:
    src: /uploads/projects/contoh-business-intelligence/data-model.webp
    alt: Diagram star schema contoh
  pages:
    - title: Ringkasan
      description: KPI utama dan tren bulanan.
      image:
        src: /uploads/projects/contoh-business-intelligence/halaman-1.webp
        alt: Halaman ringkasan dashboard contoh
    - title: Per wilayah
      image:
        src: /uploads/projects/contoh-business-intelligence/halaman-2.webp
        alt: Halaman per wilayah dashboard contoh
  insights:
    - title: Wilayah timur tertinggal
      detail: Pendapatan 15% di bawah target selama tiga bulan.
---

## Konteks Bisnis

Ini entri contoh. Ganti setiap bagian dengan cerita proyekmu, atau hapus entri ini.

## KPI

Ini entri contoh. Ganti setiap bagian dengan cerita proyekmu, atau hapus entri ini.

## Sumber Data & ETL

Ini entri contoh. Ganti setiap bagian dengan cerita proyekmu, atau hapus entri ini.

## Data Model

Ini entri contoh. Ganti setiap bagian dengan cerita proyekmu, atau hapus entri ini.

## Dashboard

Ini entri contoh. Ganti setiap bagian dengan cerita proyekmu, atau hapus entri ini.

## Insight

Ini entri contoh. Ganti setiap bagian dengan cerita proyekmu, atau hapus entri ini.
