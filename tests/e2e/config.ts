export const E2E_PORT = 4199
export const BASE_URL = `http://localhost:${E2E_PORT}`
export const SITE_URL = 'https://portfolio.example'

/** Bidang (focusAreas) profil fikstur, dicek di visitorFlow. */
export const FIXTURE_FOCUS_AREAS = {
  id: ['Data Science', 'Analisis Data', 'Desain UI/UX'],
  en: ['Data Science', 'Data Analysis', 'UI/UX Design'],
} as const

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
