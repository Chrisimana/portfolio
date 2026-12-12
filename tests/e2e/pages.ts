/*
 * Halaman yang diuji e2e (path tanpa prefiks locale). Fikstur proyek dibuat
 * oleh globalSetup.
 */
export const LOCALES = ['id', 'en'] as const
export type Locale = (typeof LOCALES)[number]

export const NAV_LABEL = { id: 'Navigasi utama', en: 'Main navigation' } as const

/** Menu sidebar yang aktif secara default (Blog mati). */
export const NAV = {
  id: [
    { label: 'Beranda', path: '' },
    { label: 'Tentang', path: '/about' },
    { label: 'Pengalaman', path: '/experience' },
    { label: 'Proyek', path: '/projects' },
    { label: 'Pencapaian', path: '/achievements' },
    { label: 'Kontak', path: '/contact' },
  ],
  en: [
    { label: 'Home', path: '' },
    { label: 'About', path: '/about' },
    { label: 'Experience', path: '/experience' },
    { label: 'Projects', path: '/projects' },
    { label: 'Achievements', path: '/achievements' },
    { label: 'Contact', path: '/contact' },
  ],
} as const

export const PAGES = [
  { name: 'beranda', path: '' },
  { name: 'tentang', path: '/about' },
  { name: 'pengalaman', path: '/experience' },
  { name: 'proyek', path: '/projects' },
  { name: 'proyek-sub-bidang', path: '/projects?category=web&sub=frontend' },
  // Satu halaman detail per bidang (fikstur di globalSetup).
  { name: 'detail-proyek-web', path: '/projects/toko-hijau' },
  { name: 'detail-proyek-mobile', path: '/projects/aplikasi-lapangan' },
  { name: 'detail-proyek-analisis-data', path: '/projects/analisis-penjualan' },
  { name: 'detail-proyek-business-intelligence', path: '/projects/dasbor-penjualan' },
  { name: 'detail-proyek-data-science', path: '/projects/prediksi-churn' },
  { name: 'detail-proyek-ui-ux', path: '/projects/desain-klinik' },
  { name: 'detail-proyek-lainnya', path: '/projects/sensor-kebun' },
  { name: 'pencapaian', path: '/achievements' },
  { name: 'kontak', path: '/contact' },
] as const
