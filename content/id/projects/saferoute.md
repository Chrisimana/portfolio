---
category: web
title: SafeRoute
shortDescription: Platform kesiapsiagaan bencana dengan peta zona risiko, jalur evakuasi, dan pemantauan cuaca real-time.
subcategory: frontend
projectType: competition
status: COMPLETED
role: Frontend Developer
featured: false
featuredOrder: null
start: 2026-03-01
end: 2026-03-31
published: true
cover:
  src: /uploads/projects/saferoute-cover.webp
  alt: Cover SafeRoute
technologies:
  - vue-js
  - pinia
  - vitest
  - vite
  - chartjs
  - vercel
  - git
  - github
links:
  demo: https://saferoute-drab.vercel.app/
  repo: https://github.com/Chrisimana/saferoute
  apiDocs: ''
  other: []
gallery:
  - src: /uploads/projects/saferoute-beranda.webp
    alt: Beranda SafeRoute dengan status risiko lokal dan cuaca terkini
  - src: /uploads/projects/saferoute-peta-evakuasi.webp
    alt: Peta interaktif dengan titik evakuasi di seluruh Indonesia
  - src: /uploads/projects/saferoute-analitik.webp
    alt: Analitik risiko dengan grafik curah hujan 24 jam terakhir
web:
  problem: Informasi risiko bencana sering sulit dipahami masyarakat umum, panduan evakuasi berbasis lokasi masih terbatas sehingga orang tidak tahu harus ke mana saat bencana terjadi, dan prosedur keselamatan tersebar di banyak sumber. Padahal kondisi cuaca berubah cepat dan menuntut informasi risiko yang selalu diperbarui serta bisa diakses langsung dari browser.
  features:
    - Peta interaktif zona risiko berwarna (GeoJSON) dengan titik evakuasi yang bisa diklik
    - Rute evakuasi dari lokasi pengguna ke titik pengungsian terdekat
    - Cuaca real-time dan prakiraan 7 hari beserta prediksi tingkat risiko
    - Deteksi risiko otomatis (Rendah, Sedang, Tinggi) berdasarkan curah hujan
    - Notifikasi darurat browser saat risiko naik ke Tinggi, tanpa notifikasi ganda
    - 'Analitik risiko: grafik curah hujan 24 jam dan distribusi tingkat risiko'
    - Panduan keselamatan 8 jenis bencana dan 80+ lokasi pengungsian di 38 provinsi
  uiHighlights:
    - Composition API dan composable yang bisa dipakai ulang (mis. kalkulator risiko)
    - 'Pinia store yang saling terhubung lewat watcher: cuaca → risiko → notifikasi'
    - Riwayat data tersimpan di localStorage untuk analitik tanpa backend
    - Antarmuka responsif dengan tema biru konsisten dan perhatian pada aksesibilitas
  architecture: 'Single Page Application berbasis Vue 3 yang berjalan sepenuhnya di browser tanpa backend. Alur datanya: lokasi pengguna dari Geolocation API -> data cuaca dari Open-Meteo -> mesin risiko berbasis ambang curah hujan -> notifikasi dan penyimpanan riwayat di localStorage. Peta dirender dengan Leaflet di atas OpenStreetMap, rute evakuasi dihitung dengan Leaflet Routing Machine (OSRM), dan grafik analitik memakai Chart.js.'
  architectureDiagram: null
  endpoints: []
  database: Tanpa database (localStorage)
  impact: 'Pengguna bisa melihat zona risiko di sekitarnya, menemukan rute ke titik evakuasi terdekat, dan memantau cuaca serta risiko secara real-time langsung dari browser, gratis dan tanpa instalasi. Proyek ini dibuat untuk IDCamp 2025 Developer Challenge: Small Apps for Big Preparedness oleh Dicoding Indonesia, dengan 34 unit test dan property-based test.'
seo: null
---

## Ringkasan

SafeRoute adalah platform web yang membantu masyarakat Indonesia mempersiapkan diri dan merespons bencana alam. Pengguna bisa melihat zona aman dan rawan, menemukan jalur evakuasi tercepat, memantau cuaca dan risiko lokal secara real-time, serta menerima peringatan darurat lewat browser, semuanya tanpa instalasi.

## Peran Saya

Saya mengerjakan proyek ini secara mandiri untuk lomba IDCamp 2025 Developer Challenge: merancang alur data dari lokasi hingga notifikasi, membangun antarmuka Vue 3, mengintegrasikan peta Leaflet dengan zona GeoJSON dan routing evakuasi, menulis mesin risiko, membuat grafik analitik dengan Chart.js, menyusun data 80+ titik evakuasi dan 8 prosedur bencana, serta menulis unit test dan property-based test.

## Tantangan & Solusi

- **Leaflet Routing Machine butuh Leaflet sebagai variabel global.** Saya mengekspos Leaflet ke `window` sebelum memuat plugin routing, sehingga plugin lama tetap berjalan di proyek berbasis ES module.
- **Peta tampil terpotong saat halaman dibuka.** Ukuran peta dihitung ulang (`invalidateSize`) setelah kontainernya selesai dirender.
- **Notifikasi darurat bisa muncul berulang.** Saya menambahkan pencegahan notifikasi ganda dalam rentang 10 menit, ditambah banner peringatan di dalam aplikasi kalau izin notifikasi browser ditolak.
- **API cuaca kadang gagal.** Aplikasi mencoba ulang otomatis setelah 60 detik.

## Yang Saya Pelajari

Proyek ini memperdalam pemahaman saya tentang Composition API dan composable di Vue 3, alur data reaktif antar-store dengan Pinia, integrasi library peta lama ke proyek modern, serta property-based testing dengan fast-check untuk memastikan logika risiko selalu sesuai ambang batasnya.
