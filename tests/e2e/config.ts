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
