---
category: web
title: Nadalaya
shortDescription: Website latihan vokal solfeggio yang menilai ketepatan nada nyanyian secara otomatis dengan CREPE dan DTW langsung di browser.
subcategory: fullstack
projectType: academic
status: COMPLETED
role: Full-Stack Developer
featured: true
featuredOrder: 2
start: 2026-09-01
end: 2026-12-08
published: true
cover:
  src: /uploads/projects/nadalaya-cover.webp
  alt: Cover Nadalaya
technologies:
  - nextjs
  - react
  - supabase
  - typescript
  - tailwind-css
  - tensorflowjs
  - chartjs
  - vitest
  - netlify
  - git
  - github
  - midtrans
  - docker
  - node-js
  - postgresql
links:
  demo: https://nadalaya-app.netlify.app/
  repo: ''
  apiDocs: ''
  other: []
gallery:
  - src: /uploads/projects/nadalaya-beranda.webp
    alt: Beranda Nadalaya dengan ilustrasi grafik nada acuan dibanding nyanyian
  - src: /uploads/projects/nadalaya-hasil-latihan.webp
    alt: Hasil latihan berisi skor akurasi, grafik nada, dan daftar nada yang meleset
  - src: /uploads/projects/nadalaya-progres.webp
    alt: Grafik progres skor latihan per jenis materi
web:
  problem: Bagian solfeggio pada tes keterampilan musik menuntut ketepatan nada yang biasanya hanya bisa dinilai oleh telinga terlatih. Tanpa pendamping, calon peserta tes sulit mengetahui apakah nyanyiannya sudah tepat, terlalu tinggi, atau terlalu rendah, dan seberapa jauh selisihnya.
  features:
    - Materi latihan tangga nada, interval, dan melodi pada tingkat Dasar, Menengah, dan Mahir
    - Acuan MIDI dengan notasi balok yang menyorot not yang sedang berbunyi
    - Perekaman suara di browser (2–60 detik) dengan indikator level suara
    - 'Analisis nada otomatis dengan CREPE + DTW: skor 0–100, grafik nada, dan daftar nada meleset dalam cent'
    - Riwayat latihan dan grafik progres skor untuk pengguna Premium
    - Paket Gratis, Uji Coba Premium, Premium, dan Paket Persiapan Tes dengan pembayaran Midtrans (Virtual Account dan QRIS)
    - 'Panel admin: kelola materi dan berkas MIDI, kelola pengguna, statistik latihan, dan laporan transaksi'
  uiHighlights:
    - Model CREPE berjalan di browser dengan TensorFlow.js, sehingga rekaman tidak pernah diunggah ke server
    - 'Alur latihan tiga langkah yang jelas: dengarkan acuan -> rekam nyanyian -> analisis dan hasil'
    - Grafik nada dan grafik progres dengan Chart.js, plus tampilan tabel sebagai alternatif yang aksesibel
    - Navigasi bawah khusus HP dan tampilan responsif di semua halaman
  architecture: 'Aplikasi Next.js (App Router, TypeScript) dengan Tailwind CSS. Supabase menangani autentikasi, database PostgreSQL dengan Row Level Security, dan penyimpanan berkas MIDI. Analisis nada berjalan di sisi klien: CREPE (TensorFlow.js) membaca tinggi nada rekaman, lalu DTW menyelaraskannya dengan acuan MIDI sebelum skor dihitung; hanya hasil analisis yang disimpan. Pembayaran memakai Midtrans dengan pembaruan status otomatis lewat notifikasi, dan aplikasi di-deploy ke Netlify.'
  architectureDiagram: null
  endpoints: []
  database: PostgreSQL (Supabase)
  impact: Nadalaya sudah online di nadalaya-app.netlify.app dan bisa dipakai untuk berlatih solfeggio secara mandiri dengan umpan balik yang objektif. Proyek ini dilengkapi 173 tes unit dan 17 tes end-to-end, audit keamanan dengan 14 temuan yang sudah diperbaiki, serta buku panduan pengguna, buku panduan admin, dan glosarium.
seo:
  title: 'Nadalaya: Website Latihan Vokal Solfeggio dengan Analisis Nada AI'
  description: 'Latihan solfeggio di browser: dengarkan acuan MIDI, rekam nyanyian, lalu dapatkan skor akurasi dan grafik nada dari analisis CREPE dan DTW.'
---

## Ringkasan

Nadalaya adalah website latihan vokal solfeggio untuk persiapan tes keterampilan musik. Pengguna memilih materi, mendengarkan acuan MIDI sambil membaca notasi balok, lalu merekam nyanyiannya. Dalam hitungan detik, Nadalaya menampilkan skor akurasi, grafik nada, dan nada mana saja yang meleset.

## Peran Saya

Saya mengerjakan Nadalaya dari awal sampai akhir: menyusun dokumen SRS dan SDD, merancang antarmuka, membangun frontend dan backend dengan Next.js dan Supabase, mengintegrasikan analisis nada CREPE + DTW di browser, menghubungkan pembayaran Midtrans, membuat panel admin, menulis pengujian dan audit keamanan, hingga menyusun buku panduan dan glosarium.

## Tantangan & Solusi

- **Rekaman suara bersifat pribadi.** Analisis nada dijalankan sepenuhnya di browser dengan TensorFlow.js, jadi rekaman tidak pernah dikirim ke server dan yang disimpan hanya hasil analisisnya.
- **Tempo dan oktaf setiap orang berbeda.** DTW menyelaraskan nyanyian dengan acuan, sehingga bernyanyi sedikit lebih cepat, lebih lambat, atau satu oktaf berbeda tetap dinilai sesuai ketepatan nadanya.
- **Model CREPE cukup besar untuk dimuat setiap kali.** Model diunduh sekali lalu disimpan di browser, sehingga analisis berikutnya lebih cepat. Analisis yang gagal juga tidak mengurangi kuota harian.
- **Notasi harus selalu cocok dengan acuan.** Notasi balok dibuat otomatis dari berkas MIDI, dan berkas yang diunggah admin divalidasi harus berupa melodi tunggal.

## Yang Saya Pelajari

Proyek ini melatih saya membangun aplikasi full-stack yang lengkap, mulai dari dokumen kebutuhan sampai produk yang online: menerapkan model deep learning di browser, merancang Row Level Security di Supabase, menangani pembayaran nyata, serta menjaga kualitas lewat pengujian otomatis dan audit keamanan.
