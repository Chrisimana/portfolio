---
category: web
title: NearBy Balikpapan
shortDescription: Direktori UMKM Balikpapan berbasis lokasi untuk menemukan kuliner, penginapan, fashion, oleh-oleh, dan jasa terdekat.
subcategory: fullstack
projectType: academic
status: COMPLETED
role: Frontend Developer & UI/UX Designer
featured: true
featuredOrder: 1
start: 2026-07-01
end: 2026-12-05
published: true
cover:
  src: /uploads/projects/nearby-balikpapan-cover.webp
  alt: Cover
technologies:
  - typescript
  - vue-js
  - tailwind-css
  - pinia
  - threejs
  - vite
  - git
  - github
links:
  demo: https://nearbybalikpapan.com/
  repo: https://github.com/Yoga141/NearBy-Bringing-Busines
  apiDocs: ''
  other: []
gallery:
  - src: /uploads/projects/nearby-balikpapan-beranda.webp
    alt: Beranda NearBy Balikpapan dengan pencarian UMKM dan rekomendasi usaha
  - src: /uploads/projects/nearby-balikpapan-daftar-umkm.webp
    alt: Daftar UMKM dengan filter kategori dan wilayah
  - src: /uploads/projects/nearby-balikpapan-panduan.webp
    alt: Halaman panduan cara mendaftarkan UMKM
web:
  problem: Banyak UMKM di Balikpapan belum punya kehadiran digital, sehingga sulit ditemukan warga sekitar. Informasi usaha lokal tersebar di media sosial dan tidak terstruktur, padahal warga butuh satu tempat untuk mencari usaha terdekat beserta alamat, jam buka, kontak, dan ulasan yang bisa dipercaya.
  features:
    - Katalog UMKM dengan pencarian serta filter kategori dan wilayah (6 kecamatan)
    - 'Halaman detail UMKM: galeri foto, info kontak, jam buka, tombol WhatsApp, dan tautan Google Maps'
    - Ulasan dan rating dari pengguna nyata (satu akun satu ulasan per UMKM)
    - Favorit untuk menyimpan UMKM pilihan
    - Dashboard pemilik UMKM dan admin, termasuk ekspor/impor data lewat Excel
    - Pengelolaan foto dan video media sosial UMKM dari dashboard
    - Mode terang/gelap dan tampilan responsif dari HP sampai desktop
  uiHighlights:
    - Hero Beranda dengan animasi partikel 3D (Three.js) yang melambangkan titik-titik UMKM di sekitar pengguna, otomatis lebih tenang saat pengguna memilih reduced motion
    - Pinia store untuk autentikasi, tema, dan favorit
    - 'Komponen terpisah per bagian: hero, kategori, wilayah, galeri detail dengan lightbox, form ulasan, dan navigasi khusus HP'
    - Desain antarmuka dengan palet biru dan aksen kuning yang konsisten di semua halaman
  architecture: Frontend berupa Single Page Application Vue 3 + TypeScript (Vite, Tailwind CSS, Pinia, Vue Router) yang memanggil REST API Laravel. Autentikasi memakai token Laravel Sanctum dengan pembagian peran admin, pemilik UMKM, dan pengguna. Frontend hasil build dan API di-deploy di domain yang sama lewat cPanel.
  architectureDiagram: null
  endpoints: []
  database: SQLite, MySQL
  impact: NearBy Balikpapan sudah online di nearbybalikpapan.com. Warga bisa mencari UMKM terdekat berdasarkan kategori dan wilayah, sedangkan pemilik UMKM bisa mendaftarkan dan mengelola usahanya sendiri. Proyek ini dikerjakan berkelompok untuk mata kuliah Inovasi Sosial di Institut Teknologi Kalimantan sebagai dukungan digitalisasi UMKM lokal.
seo: null
---

## Ringkasan

NearBy Balikpapan adalah direktori UMKM berbasis lokasi yang membantu warga menemukan usaha lokal di sekitar Balikpapan, mulai dari kuliner, penginapan, fashion, oleh-oleh, hingga jasa. Pemilik UMKM bisa mendaftarkan usahanya, mengelola foto dan informasi, lalu menerima ulasan dari pengunjung.

## Peran Saya

Dalam tim, saya memegang frontend dan UI/UX: merancang tampilan dan alur pengguna, lalu membangun antarmuka dengan Vue 3, TypeScript, dan Tailwind CSS, mulai dari Beranda, katalog dan filter UMKM, halaman detail, hingga tampilan responsif untuk HP.

## Tantangan & Solusi

- **Hero Beranda ingin terasa hidup tanpa membebani perangkat.** Animasi partikel 3D dibuat dengan Three.js, ukuran canvas mengikuti kontainer, dan gerakannya dikurangi saat pengguna mengaktifkan reduced motion.
- **Banyak UMKM belum punya foto.** Kartu dan galeri menampilkan placeholder yang tetap rapi, jadi tata letak tidak rusak.
- **Tampilan harus nyaman di HP.** Navigasi khusus HP dan grid yang menyesuaikan lebar layar dipakai di semua halaman.

## Yang Saya Pelajari

Proyek ini mengajarkan saya bekerja dalam tim dengan pembagian frontend dan backend yang jelas, menghubungkan antarmuka Vue ke REST API, mengelola state dengan Pinia, serta menerjemahkan desain UI/UX menjadi komponen yang konsisten dan responsif.
