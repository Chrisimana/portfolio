# 🗂️ Personal Developer Portfolio

<div align="center">

**🌐 Bahasa:** **Indonesia** · [English](README.en.md)

<br />

![Nuxt](https://img.shields.io/badge/Nuxt-4-00DC82?style=flat&logo=nuxtdotjs&logoColor=white)
![Vue.js](https://img.shields.io/badge/Vue.js-3-4FC08D?style=flat&logo=vuedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![Nuxt Content](https://img.shields.io/badge/Nuxt_Content-3-00DC82?style=flat&logo=nuxtdotjs&logoColor=white)
![Cloudflare Pages](https://img.shields.io/badge/Cloudflare_Pages-static-F38020?style=flat&logo=cloudflarepages&logoColor=white)
![License](https://img.shields.io/badge/license-All_Rights_Reserved-red?style=flat)

<br />

**Situs portofolio pribadi**

</div>

---

## 📋 Tentang

Portofolio ini menampilkan profil, pengalaman, proyek, dan pencapaian saya. Situsnya statis penuh: setiap halaman diprerender menjadi HTML saat build, tersedia dalam Bahasa Indonesia dan Inggris, lalu di-deploy ke Cloudflare Pages. Seluruh isinya berasal dari berkas di `content/` dan bisa dikelola lewat panel admin di `/admin/` tanpa menyentuh kode. Tanpa database, tanpa server runtime, dan semua layanan yang dipakai gratis.

**Halaman:** Beranda · Tentang · Pengalaman · Proyek (+ detail) · Pencapaian · Kontak · Blog (nonaktif secara default). Setiap menu bisa dimatikan dari data; menu yang mati hilang dari sidebar, tidak di-build, dan membalas 404.

---

## 🚀 Proyek Unggulan

| Proyek | Ringkasan | Tautan |
|--------|-----------|--------|
| **SafeRoute** | Platform kesiapsiagaan bencana dengan peta risiko interaktif, cuaca real-time, dan jalur evakuasi (proyek lomba IDCamp 2025 Developer Challenge oleh Dicoding Indonesia) | [Demo](https://saferoute-drab.vercel.app/#/) · [Kode](https://github.com/Chrisimana/saferoute) |
| **DisasterSense AI** | Sistem peringatan dini bencana berbasis lokasi yang menghitung tingkat risiko dari data cuaca real-time (proyek lomba IDCamp 2025 Developer Challenge oleh Dicoding Indonesia) | [Demo](https://disastersense-ai.vercel.app/) · [Kode](https://github.com/Chrisimana/disastersense-ai) |
| **Ecotopia Sphere** | Platform edukasi gaya hidup ramah lingkungan dengan showcase teknologi hijau dan ruang aksi komunitas (proyek akhir mata kuliah Desain Web, Informatika ITK) | [Demo](https://ecotopia-sphere.vercel.app/) · [Kode](https://github.com/Chrisimana/ecotopia-sphere) |
| **EcoTopia Sphere (Desain UI/UX)** | Perancangan antarmuka, alur pengguna, dan sistem komponen untuk EcoTopia Sphere, dikerjakan di Figma (bagian dari proyek akhir mata kuliah Desain Web, Informatika ITK) | [Figma](https://www.figma.com/design/lhdJK3EnwUYlHKJQvdhUNK/Website-%7C-EcoTopia-Sphere?node-id=3-11) |
| **NearBy Balikpapan** | Direktori UMKM berbasis lokasi untuk menemukan usaha kecil menengah terdekat di Balikpapan (proyek tim, peran saya: Front-End & UI/UX) | [Demo](https://nearbybalikpapan.com/) · [Kode](https://github.com/Yoga141/NearBy-Bringing-Busines) |

Detail tiap proyek tersedia di halaman situs.

---

## 🛠️ Dibangun Dengan

- **Nuxt 4** + **Vue 3** (Composition API) + **TypeScript** (`strict`)
- **Tailwind CSS 4** : design system dibangun sendiri, tema terang/gelap
- **Nuxt Content 3** + **zod** : Markdown/JSON sebagai sumber data tunggal, divalidasi saat build
- **@nuxtjs/i18n** : dwibahasa ID/EN dengan `hreflang` & `canonical`
- **@nuxt/image** : gambar responsif dihasilkan saat build
- **Embla Carousel** : slider galeri dengan swipe, keyboard, dan thumbnail
- **Sveltia CMS** : panel admin berbasis Git di `/admin/`
- **Vitest** + **Playwright** + **axe-core** : unit, komponen, E2E, dan aksesibilitas
- **Cloudflare Pages** : hosting statis

---

## ✨ Sorotan

- Layout sidebar di desktop, drawer di ponsel, transisi halaman yang menghormati `prefers-reduced-motion`
- Durasi pengalaman dihitung otomatis ("1 tahun 2 bulan", "Sekarang")
- Filter dengan jumlah, pencarian, dan pengurutan di Proyek dan Pencapaian
- Slider galeri + lightbox dengan zoom; setiap gambar wajib punya teks alternatif
- SEO lengkap: Open Graph, JSON-LD, `sitemap.xml`, `robots.txt`
- Konten tidak valid menggagalkan build dengan pesan Bahasa Indonesia yang menunjuk file dan field-nya
- Aksesibilitas diuji otomatis dengan axe di semua halaman, kedua bahasa, kedua tema

---

## 💻 Menjalankan Secara Lokal

Butuh **Node.js 22.19+ atau 24.11+** (lihat `.nvmrc`) dan Google Chrome (untuk test E2E).

```bash
npm install
npm run dev          # http://localhost:3000
```

| Perintah | Fungsi |
|----------|--------|
| `npm run dev` | Server pengembangan |
| `npm run generate` | Build statis ke `dist/` (didahului `npm run validate`) |
| `npm run validate` | Validasi konten, ukuran gambar, data pribadi di kode, dan form admin vs schema |
| `npm run lint` / `npm run typecheck` | ESLint / pemeriksaan tipe |
| `npm run test:unit` | Test unit dan komponen |
| `npm run test:e2e` | Build salinan sementara berisi fikstur, lalu test navigasi, slider, drawer, responsif, dan axe |

Salin `.env.example` menjadi `.env` bila situs memakai domain selain bawaan (`NUXT_PUBLIC_SITE_URL`).

---

## 📝 Mengelola Konten

Semua isi ada di `content/`, gambar di `public/uploads/`:

```
content/
  settings/site.json          nama, foto, email, CV, media sosial, menu, SEO
  {id,en}/settings/profile.md peran, bidang, headline, bio singkat, bio lengkap (isi markdown)
  technologies/*.json         teknologi (dirujuk proyek & pengalaman lewat slug)
  {id,en}/projects/*.md       proyek
  {id,en}/experience/*.md     pengalaman kerja & organisasi
  {id,en}/education/*.md      pendidikan
  {id,en}/achievements/*.md   pencapaian
  {id,en}/blog/*.md           blog (artikel di situs, atau link ke Medium/platform lain)
```

Cara termudah adalah lewat **panel admin** di `/admin/` (Sveltia CMS): isi form, tekan Save, dan Cloudflare Pages build ulang otomatis. Gambar dikompres ke WebP secara otomatis. Panduan pemasangan langkah demi langkah ada di **[docs/ADMIN-SETUP.md](docs/ADMIN-SETUP.md)**.

Mengedit berkas langsung juga boleh; aturan setiap field ada di `shared/content-schema.ts`. Versi Inggris boleh menyusul: bila belum ada, situs memakai versi Indonesia.

---

## 📄 Lisensi

**All Rights Reserved** © 2026 Christian Imanuel Admojo (Chrisimana).
Lihat [License.md](License.md).

Kode ini dipublikasikan untuk keperluan **evaluasi portofolio saja**. Tidak diberikan izin untuk menggunakan, menyalin, memodifikasi, menggabungkan, menerbitkan, mendistribusikan, atau menjual sebagian maupun seluruhnya tanpa izin tertulis dari penulis.

---

## 📬 Kontak

- **Email:** christianimanueladmojo@gmail.com
- **LinkedIn:** <https://www.linkedin.com/in/christian-imanuel-admojo-a78102324/>
- **GitHub:** <https://github.com/Chrisimana>
