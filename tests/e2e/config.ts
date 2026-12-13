export const E2E_PORT = 4199
export const BASE_URL = `http://localhost:${E2E_PORT}`
export const SITE_URL = 'https://portfolio.example'

/** Bidang (focusAreas) profil fikstur, dicek di visitorFlow. `i18n: duplicate`: sama di ID dan EN. */
export const FIXTURE_FOCUS_AREAS = ['Data Science', 'Data Analysis', 'UI/UX Design'] as const

/** Artikel blog fikstur. `externalUrl` diisi = artikel Medium tanpa halaman detail. */
export const FIXTURE_BLOG = [
  {
    slug: 'catatan-nuxt',
    date: '2025-06-01',
    title: { id: 'Catatan Belajar Nuxt', en: 'Notes on Learning Nuxt' },
    summary: { id: 'Ringkasan catatan belajar Nuxt.', en: 'A summary of my Nuxt notes.' },
    externalUrl: undefined,
  },
  {
    slug: 'artikel-medium',
    date: '2025-07-01',
    title: { id: 'Analisis Churn di Medium', en: 'Churn Analysis on Medium' },
    summary: { id: 'Artikel lengkap ada di Medium.', en: 'The full article is on Medium.' },
    externalUrl: 'https://medium.com/@contoh/analisis-churn',
  },
] as const

/**
 * Media sosial fikstur (maks. 15, sesuai LIMITS.socialsMax), urut seperti di admin.
 * Sengaja memuat warna sulit: terang (Kaggle, Hugging Face, Telegram, WhatsApp), hitam
 * (GitHub, Medium, Steam), dan "Lainnya" dengan Teks tampilan sendiri.
 * `sidebar: true` = "Tampilkan di sidebar". Sengaja 6 akun: sidebar harus memotongnya jadi 5.
 */
export const FIXTURE_SOCIALS = [
  { platform: 'linkedin', url: 'https://www.linkedin.com/in/contoh', label: 'LinkedIn' },
  { platform: 'github', url: 'https://github.com/contoh', label: 'GitHub', sidebar: true },
  { platform: 'kaggle', url: 'https://www.kaggle.com/contoh', label: 'Kaggle', sidebar: true },
  { platform: 'hugging-face', url: 'https://huggingface.co/contoh', label: 'Hugging Face' },
  { platform: 'medium', url: 'https://medium.com/@contoh', label: 'Medium', sidebar: true },
  { platform: 'artstation', url: 'https://www.artstation.com/contoh', label: 'ArtStation' },
  { platform: 'flickr', url: 'https://www.flickr.com/photos/contoh', label: 'Flickr' },
  { platform: 'sketchfab', url: 'https://sketchfab.com/contoh', label: 'Sketchfab' },
  { platform: 'itch-io', url: 'https://contoh.itch.io', label: 'itch.io' },
  { platform: 'steam', url: 'https://steamcommunity.com/id/contoh', label: 'Steam' },
  { platform: 'youtube', url: 'https://www.youtube.com/@contoh', label: 'YouTube', sidebar: true },
  { platform: 'x', url: 'https://x.com/contoh', label: 'X (Twitter)' },
  { platform: 'telegram', url: 'https://t.me/contoh', label: 'Telegram' },
  { platform: 'whatsapp', url: 'https://wa.me/6281200000000', label: 'WhatsApp', sidebar: true },
  { platform: 'other', url: 'https://contoh.my.id/arsip', label: 'Arsip Tulisan', custom: true, sidebar: true },
] as const

/**
 * Pengalaman fikstur. Sengaja tanpa kelompok "work": tab kosong harus disembunyikan dan tab
 * pertama yang berisi (Organisasi) aktif sejak HTML prerender. Urutan yang diharapkan per tab:
 * masih berjalan dulu, lalu tanggal mulai terbaru. Logo lebar (16:9) untuk cek "tidak terpotong".
 */
export const FIXTURE_EXPERIENCE = [
  { slug: 'org-lama', position: 'Staf Lama', group: 'organization', type: 'organization', start: '2024-01-01', end: '2024-12-31', logo: true },
  { slug: 'org-berjalan', position: 'Ketua Berjalan', group: 'organization', type: 'committee', start: '2023-05-01', end: '', tech: ['typescript', 'nodejs', 'd3'] },
  { slug: 'org-baru', position: 'Staf Baru', group: 'organization', type: 'organization', start: '2025-02-01', end: '2025-06-30' },
  { slug: 'program-bootcamp', position: 'Peserta Bootcamp', group: 'program', type: 'bootcamp', start: '2025-02-01', end: '2025-07-01' },
  { slug: 'program-kkn', position: 'Peserta Inovasi Sosial', group: 'program', type: 'community_service', start: '2024-07-01', end: '2024-08-30' },
] as const
/** Urutan tampil yang diharapkan di tab Organisasi. */
export const EXPECTED_ORGANIZATION_ORDER = ['Ketua Berjalan', 'Staf Baru', 'Staf Lama']

/**
 * Teknologi fikstur yang dirujuk proyek fikstur. Koleksi Teknologi asli bisa dikosongkan lewat
 * admin, jadi e2e memakai daftarnya sendiri. `main: true` memunculkan bagian Keahlian di Beranda.
 * Sengaja tidak urut abjad, ada huruf kecil ("d3.js") dan titik ("Node.js"); globalSetup juga menulis
 * field lama `order` secara terbalik. Situs harus tetap menampilkan urutan abjad (lihat EXPECTED_TECH_ORDER).
 */
export const FIXTURE_TECHNOLOGIES = [
  { slug: 'nuxt', name: 'Nuxt', category: 'Frontend', main: true },
  { slug: 'vue', name: 'Vue', category: 'Frontend', main: true },
  { slug: 'typescript', name: 'TypeScript', category: 'Frontend', main: true },
  { slug: 'tailwind', name: 'Tailwind CSS', category: 'Frontend', main: false },
  { slug: 'nuxt-content', name: 'Nuxt Content', category: 'Tools', main: false },
  { slug: 'nodejs', name: 'Node.js', category: 'Backend', main: true },
  { slug: 'd3', name: 'd3.js', category: 'Frontend', main: true },
] as const

/** Urutan abjad yang diharapkan di situs. */
export const EXPECTED_TECH_ORDER = {
  /** Keahlian Beranda, filter "Semua" (hanya `main`). */
  skillsAll: ['d3.js', 'Node.js', 'Nuxt', 'TypeScript', 'Vue'],
  /** Keahlian Beranda, filter Frontend. */
  skillsFrontend: ['d3.js', 'Nuxt', 'TypeScript', 'Vue'],
  /** Chip proyek toko-hijau (detail); kartu menampilkan 4 pertama + "+1". */
  project: ['d3.js', 'Node.js', 'Nuxt', 'Tailwind CSS', 'TypeScript'],
  /** Chip pengalaman "Ketua Berjalan". */
  experience: ['d3.js', 'Node.js', 'TypeScript'],
}
