---
category: web
title: EcoTopia Sphere
shortDescription: Platform edukasi gaya hidup ramah lingkungan berisi tips, inovasi kota cerdas, dan fitur berbagi aksi hijau.
subcategory: frontend
projectType: academic
status: COMPLETED
role: Frontend Developer & UI Designer
featured: false
featuredOrder: null
start: 2025-09-01
end: 2025-12-19
published: true
cover:
  src: /uploads/projects/ecotopia-sphere-cover.webp
  alt: Cover EcoTopia Sphere
technologies:
  - vue-js
  - tailwind-css
  - vite
  - vercel
  - git
  - github
links:
  demo: https://ecotopia-sphere.vercel.app/
  repo: https://github.com/Chrisimana/ecotopia-sphere
  apiDocs: ''
  other: []
gallery:
  - src: /uploads/projects/ecotopia-sphere-beranda.webp
    alt: Beranda EcoTopia Sphere dengan hero kota hijau dan tagline platform
  - src: /uploads/projects/ecotopia-sphere-tips.webp
    alt: Halaman Tips gaya hidup hijau dengan filter kategori
  - src: /uploads/projects/ecotopia-sphere-smart-action.webp
    alt: Halaman Smart Action dengan form berbagi aksi hijau
web:
  problem: Informasi tentang gaya hidup hijau sering tersebar dan tidak terstruktur, sehingga masyarakat sulit memulainya. Inovasi kota cerdas (Smart City) juga jarang dijelaskan dengan cara yang visual dan mudah dipahami, dan belum banyak ruang digital tempat masyarakat bisa berbagi aksi hijau untuk saling menginspirasi.
  features:
    - 'Tips gaya hidup hijau dengan filter kategori: Energi, Air, Sampah, Transportasi'
    - 12 artikel tips, masing-masing punya halaman baca tersendiri
    - Showcase 10 inovasi teknologi hijau untuk kota cerdas
    - 'Smart Action: form berbagi aksi hijau dengan kategori dan daftar aksi komunitas'
    - Data aksi tersimpan di browser sehingga tidak hilang saat halaman dimuat ulang
    - Statistik dampak dengan animasi angka di Beranda
    - Halaman Tentang berisi visi, misi, makna nama, dan filosofi logo
  uiHighlights:
    - 'Arsitektur berbasis komponen: setiap section halaman dipisah menjadi komponen Vue yang bisa dipakai ulang'
    - Composition API (ref, computed, onMounted) untuk filter tips dan form aksi
    - 'Komunikasi komponen lewat props dan emits: form -> halaman Smart Action -> localStorage'
    - Palet warna hijau kustom di Tailwind CSS dan layout responsif dari HP sampai desktop
    - Lazy loading halaman artikel supaya muatan awal lebih ringan
  architecture: Single Page Application berbasis Vue 3 yang berjalan sepenuhnya di browser tanpa backend. Vue Router (mode history) mengatur 5 halaman utama dan 12 halaman artikel yang dimuat secara lazy. Data aksi dari form Smart Action dikirim ke komponen induk lewat emit, lalu disimpan di localStorage. Tampilan dibangun dengan Tailwind CSS dan aplikasi di-deploy ke Vercel.
  architectureDiagram: null
  endpoints: []
  database: localStorage
  impact: Pengunjung bisa mempelajari langkah sederhana gaya hidup hijau, mengenal inovasi kota cerdas, dan membagikan aksi hijau mereka sendiri langsung dari browser, baik di HP maupun desktop. Web ini juga saya jadikan objek evaluasi usability pada mata kuliah Interaksi Manusia dan Komputer.
seo: null
---

## Ringkasan

EcoTopia Sphere adalah platform web interaktif untuk meningkatkan kesadaran masyarakat terhadap gaya hidup ramah lingkungan di era kota cerdas. Platform ini menggabungkan tiga pilar dalam satu ekosistem: edukasi lewat tips dan artikel, inovasi lewat showcase teknologi hijau, dan aksi lewat fitur berbagi aksi hijau antarpengguna.

## Peran Saya

Saya mengerjakan proyek ini secara mandiri, mulai dari merancang struktur komponen dan alur data, mendesain layout dan palet warna, membangun seluruh komponen Vue dengan Composition API, mengatur routing dengan lazy loading, hingga menulis semua konten artikel dan deskripsi inovasi.

## Tantangan & Solusi

- **Data aksi pengguna hilang saat halaman dimuat ulang.** Aksi yang dikirim disimpan di localStorage dan dibaca kembali saat halaman dibuka.
- **Bundle awal membengkak karena banyak halaman artikel.** Ke-12 halaman artikel dimuat secara lazy, jadi hanya diunduh saat dibuka.
- **Halaman artikel terasa ramai oleh navbar dan footer.** Navbar dan footer disembunyikan khusus di halaman artikel supaya pembaca bisa fokus.
- **Data uji menumpuk selama pengembangan.** Saya menambahkan pintasan tersembunyi (tekan D tiga kali) untuk menghapus semua data aksi.

## Yang Saya Pelajari

Proyek ini melatih saya menyusun aplikasi Vue 3 berbasis komponen yang rapi, memakai Composition API serta props dan emits untuk alur data antarkomponen, mengonfigurasi tema kustom di Tailwind CSS, dan menerapkan lazy loading untuk menjaga performa.
