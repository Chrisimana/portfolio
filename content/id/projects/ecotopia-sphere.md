---
title: Ecotopia Sphere
shortDescription: Platform edukasi gaya hidup ramah lingkungan dengan showcase teknologi hijau dan ruang aksi komunitas.
category: web
subcategory: frontend
projectType: academic
status: COMPLETED
featured: true
featuredOrder: 4
start: 2025-05-12
end: 2025-05-12
published: true
cover:
  src: /uploads/projects/ecotopia-sphere/cover.webp
  alt: Halaman utama Ecotopia Sphere dengan ilustrasi kota hijau berkelanjutan
technologies: [vue, vue-router, vite, tailwind]
links:
  demo: https://ecotopia-sphere.vercel.app/
  repo: https://github.com/Chrisimana/ecotopia-sphere
gallery:
  - src: /uploads/projects/ecotopia-sphere/tentang.webp
    alt: Halaman Tentang EcoTopia Sphere dengan visi dan misi platform
  - src: /uploads/projects/ecotopia-sphere/tips.webp
    alt: Halaman Tips Hidup Hijau dengan filter kategori dan kartu tip
  - src: /uploads/projects/ecotopia-sphere/artikel.webp
    alt: Halaman artikel edukasi tentang hemat energi listrik
  - src: /uploads/projects/ecotopia-sphere/inovasicerdas.webp
    alt: Halaman Inovasi Cerdas berisi showcase teknologi hijau perkotaan
  - src: /uploads/projects/ecotopia-sphere/smartaction.webp
    alt: Halaman Smart Action Hub dengan formulir berbagi aksi lingkungan
web:
  problem: Edukasi tentang gaya hidup ramah lingkungan sering tersebar di berbagai sumber yang terpisah, dan masyarakat kekurangan platform yang menyatukan pembelajaran dengan ruang untuk benar-benar berpartisipasi dalam aksi lingkungan secara nyata.
  features:
    - 12 artikel edukasi terstruktur seputar energi, air, sampah, dan transportasi
    - Showcase 10 inovasi teknologi hijau untuk lingkungan perkotaan
    - Ruang aksi komunitas untuk berbagi dan menginspirasi aksi lingkungan
    - Statistik dampak kolektif yang dianimasikan
    - "Halaman tentang platform: visi, misi, filosofi, dan makna logo"
  impact: Ecotopia Sphere menyediakan satu platform terpusat untuk belajar tentang gaya hidup berkelanjutan sekaligus ruang bagi pengguna untuk berbagi aksi nyata mereka, seluruhnya dapat diakses langsung dari browser.
---

## Ringkasan

Ecotopia Sphere adalah platform web yang mempromosikan kesadaran lingkungan
dan gaya hidup berkelanjutan dalam konteks kota cerdas, menghubungkan
edukasi, aksi komunitas, dan inovasi teknologi hijau dalam satu ekosistem
digital.

## Konteks Proyek

EcoTopia Sphere adalah proyek akhir mata kuliah Desain Web pada Program Studi
Informatika, Institut Teknologi Kalimantan (ITK). Proyek ini dikerjakan utuh
dari desain hingga implementasi: rancangan antarmuka aslinya dibuat di
[Figma](https://www.figma.com/design/lhdJK3EnwUYlHKJQvdhUNK/Website-%7C-EcoTopia-Sphere?node-id=3-11),
lalu diwujudkan menjadi situs web yang berjalan di
[ecotopia-sphere.vercel.app](https://ecotopia-sphere.vercel.app/).

## Solusi

Ecotopia Sphere menyatukan artikel edukasi terstruktur, showcase inovasi
teknologi hijau untuk lingkungan perkotaan, dan ruang komunitas tempat
pengguna dapat membagikan aksi lingkungan mereka sendiri sebagai inspirasi
bagi orang lain, dilengkapi statistik dampak kolektif yang dianimasikan.

## Teknologi yang Digunakan

Vue 3 (Composition API) dan Vite dipilih untuk membangun single-page
application yang ringan dengan navigasi history mode via Vue Router.
Tailwind CSS mempercepat penyusunan tampilan yang konsisten tanpa CSS custom
berlebih. Karena seluruh konten bersifat statis dan interaksi komunitas
disimpan di `localStorage`, aplikasi ini tidak memerlukan backend sama
sekali.

## Tantangan

Menyusun struktur konten edukasi yang cukup banyak (12 artikel, 10 inovasi)
agar tetap mudah dinavigasi tanpa membuat halaman terasa padat atau
membingungkan.

## Hal-hal yang Saya Pelajari

Proyek ini mempertajam kemampuan menyusun arsitektur informasi untuk konten
edukasi dalam jumlah besar, serta memanfaatkan `localStorage` sebagai
pengganti backend sederhana untuk fitur komunitas berbasis kontribusi
pengguna.
