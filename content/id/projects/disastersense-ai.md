---
category: web
title: DisasterSense AI
shortDescription: Sistem peringatan dini bencana yang menghitung tingkat risiko secara otomatis dari data cuaca real-time berbasis lokasi.
subcategory: frontend
projectType: competition
status: COMPLETED
role: Frontend Developer
featured: false
featuredOrder: null
start: 2026-02-01
end: 2026-02-28
published: true
cover:
  src: /uploads/projects/disastersense-ai-cover.webp
  alt: Cover DisasterSense AI
technologies:
  - git
  - github
  - react
  - typescript
  - vercel
  - vite
  - vitest
links:
  demo: https://disastersense-ai.vercel.app/
  repo: https://github.com/Chrisimana/disastersense-ai
  apiDocs: ''
  other: []
gallery:
  - src: /uploads/projects/disastersense-ai-beranda.webp
    alt: Halaman utama DisasterSense AI dengan tombol cek risiko
  - src: /uploads/projects/disastersense-ai-dashboard.webp
    alt: Dashboard risiko dengan status, data cuaca, dan rekomendasi tindakan
  - src: /uploads/projects/disastersense-ai-peta-risiko.webp
    alt: Peta risiko interaktif dengan penanda tingkat bahaya
web:
  problem: Sistem peringatan bencana yang ada sering terlalu teknis untuk masyarakat umum, edukasi kebencanaan tersebar di banyak sumber, dan banyak solusi mengharuskan instalasi aplikasi. Padahal saat kondisi darurat, informasi risiko berbasis lokasi yang mudah dipahami dan bisa diakses langsung dari browser jauh lebih dibutuhkan.
  features:
    - Deteksi lokasi otomatis via GPS atau input manual dengan reverse geocoding
    - 'Data cuaca real-time: curah hujan, kecepatan angin, kelembapan, dan suhu'
    - 'Kalkulasi risiko otomatis dengan tiga level: Aman, Waspada, Bahaya'
    - Peta risiko interaktif dengan penanda berwarna sesuai tingkat bahaya
    - Edukasi kesiapsiagaan untuk 11 jenis bencana alam di Indonesia
    - Notifikasi browser dan riwayat perubahan status risiko
  uiHighlights:
    - State global ringan dengan Zustand (lokasi, cuaca, risiko, riwayat alert)
    - Data cuaca terakhir tetap tampil saat API gagal (stale data fallback)
    - Lokasi terakhir tersimpan di localStorage
    - Antarmuka responsif dengan tema biru gelap yang konsisten
  architecture: 'Aplikasi berjalan sepenuhnya di browser tanpa backend. Alur datanya: lokasi pengguna (GPS atau input manual) -> data cuaca dari Open-Meteo API -> mesin risiko yang mengklasifikasikan Aman/Waspada/Bahaya berdasarkan ambang curah hujan dan kecepatan angin -> notifikasi dan riwayat alert. Peta dirender dengan Leaflet di atas OpenStreetMap, dan reverse geocoding memakai Nominatim.'
  architectureDiagram: null
  endpoints: []
  database: Tanpa database (localStorage)
  impact: 'Pengguna bisa mengetahui estimasi risiko bencana di lokasinya beserta rekomendasi tindakan langsung dari browser, tanpa instalasi. Proyek ini dibuat untuk IDCamp 2025 Developer Challenge: Small Apps for Big Preparedness oleh Dicoding Indonesia, dan logika intinya diuji dengan unit test serta property-based test.'
seo:
  title: DisasterSense AI
  description: Sistem peringatan dini bencana yang menghitung tingkat risiko secara otomatis dari data cuaca real-time berbasis lokasi.
---

\## Ringkasan

DisasterSense AI adalah aplikasi web peringatan dini bencana yang membantu masyarakat Indonesia mempersiapkan diri menghadapi bencana alam. Aplikasi ini menganalisis data cuaca real-time sesuai lokasi pengguna, lalu menghitung tingkat risiko secara otomatis dan memberikan rekomendasi tindakan yang mudah dipahami.

\## Peran Saya

Saya mengerjakan proyek ini secara mandiri untuk lomba IDCamp 2025 Developer Challenge: merancang alur data dari lokasi hingga notifikasi, membangun antarmuka React dan TypeScript, mengintegrasikan peta Leaflet, menulis mesin kalkulasi risiko, menyusun konten edukasi 11 jenis bencana, serta menulis unit test dan property-based test untuk semua service.

\## Tantangan & Solusi

\- \*\*Menentukan ambang risiko dari data cuaca mentah.\*\* Saya memakai aturan ambang yang transparan dan mudah dijelaskan: curah hujan di atas 50 mm/jam atau angin di atas 70 km/jam berarti Bahaya, rentang menengah berarti Waspada.

\- \*\*Izin lokasi ditolak pengguna.\*\* Saya menyediakan input manual berupa nama kota atau koordinat, lengkap dengan reverse geocoding, sehingga alurnya tetap mulus.

\- \*\*API cuaca tidak tersedia.\*\* Aplikasi menampilkan data terakhir yang berhasil diambil dengan penanda bahwa data tersebut lama, jadi pengguna tidak melihat layar kosong.

\## Yang Saya Pelajari

Proyek ini memperkuat pemahaman saya tentang state management minimal dengan Zustand, pola fallback data saat API gagal, dan property-based testing dengan fast-check untuk memastikan logika risiko selalu menghasilkan status yang valid.
