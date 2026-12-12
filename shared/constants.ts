/* ---------- Proyek per bidang ---------- */

/** Bidang utama proyek. Urutan di sini = urutan pill filter. */
export const PROJECT_CATEGORIES = [
  'web', 'mobile', 'data-analysis', 'business-intelligence', 'data-science', 'ui-ux', 'other',
] as const
export type ProjectCategoryValue = (typeof PROJECT_CATEGORIES)[number]

/** Sub-bidang per bidang. `other` tidak ada di sini: sub-bidangnya teks bebas. */
export const PROJECT_SUBCATEGORIES = {
  'web': ['frontend', 'backend', 'fullstack'],
  'mobile': ['android', 'ios', 'cross-platform'],
  'data-analysis': ['exploratory', 'reporting', 'sql-analysis'],
  'business-intelligence': ['dashboard', 'data-modeling', 'etl'],
  'data-science': ['machine-learning', 'deep-learning', 'nlp', 'computer-vision', 'time-series'],
  'ui-ux': ['research', 'ui-design', 'prototype', 'design-system'],
} as const satisfies Record<Exclude<ProjectCategoryValue, 'other'>, readonly string[]>

/** Bidang → nama objek field khusus di frontmatter. `other` tidak punya field khusus. */
export const PROJECT_DETAIL_KEYS = {
  'web': 'web',
  'mobile': 'mobile',
  'data-analysis': 'dataAnalysis',
  'business-intelligence': 'businessIntelligence',
  'data-science': 'dataScience',
  'ui-ux': 'uiUx',
} as const satisfies Record<Exclude<ProjectCategoryValue, 'other'>, string>
export type ProjectDetailKey = (typeof PROJECT_DETAIL_KEYS)[keyof typeof PROJECT_DETAIL_KEYS]

/**
 * Kategori lama yang pernah dipakai proyek → bidang baru. Dipakai untuk tautan
 * lama `/projects?category=WEB`. Kategori lama lain tidak pernah terpakai, jadi
 * tidak dipetakan.
 */
export const LEGACY_PROJECT_CATEGORIES = {
  WEB: 'web',
  DESIGN: 'ui-ux',
} as const satisfies Record<string, ProjectCategoryValue>

export const PROJECT_TYPES = ['personal', 'team', 'academic', 'competition', 'internship', 'freelance'] as const

/** Jenis tautan per bidang (urutan = urutan tombol). `other` (daftar bebas) selalu tersedia. */
export const PROJECT_LINKS = {
  'web': ['demo', 'repo', 'apiDocs'],
  'mobile': ['playStore', 'appStore', 'apk', 'repo'],
  'data-analysis': ['notebook', 'report', 'slides'],
  'business-intelligence': ['dashboard', 'report'],
  'data-science': ['notebook', 'model', 'demo', 'paper'],
  'ui-ux': ['figma', 'prototype', 'showcase'],
  'other': ['demo', 'repo'],
} as const satisfies Record<ProjectCategoryValue, readonly string[]>

export const PROJECT_LINK_KEYS = [
  'demo', 'repo', 'apiDocs', 'playStore', 'appStore', 'apk', 'notebook', 'report',
  'slides', 'dashboard', 'model', 'paper', 'figma', 'prototype', 'showcase',
] as const

export const MOBILE_PLATFORMS = ['android', 'ios'] as const
export const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const
export const DS_TASK_TYPES = [
  'classification', 'regression', 'clustering', 'forecasting', 'nlp',
  'computer-vision', 'recommendation', 'other',
] as const
export const DESIGN_STAGES = ['wireframe', 'low-fidelity', 'high-fidelity', 'final'] as const

/** Host yang boleh di-embed (iframe) di proyek Business Intelligence. Sama dengan `frame-src` di public/_headers. */
export const DASHBOARD_EMBED_HOSTS = ['app.powerbi.com', 'public.tableau.com', 'lookerstudio.google.com'] as const

export const PROJECT_STATUSES = ['COMPLETED', 'IN_PROGRESS', 'ARCHIVED'] as const
export const TECH_CATEGORIES = ['Frontend', 'Backend', 'Mobile', 'Database', 'Design', 'Data/AI', 'Tools'] as const
export const LOCALES = ['id', 'en'] as const

/* Nilai pilihan (enum). Labelnya ada di i18n/locales, kunci `enums.<nama>.<nilai>`. */
export const WORK_MODES = ['remote', 'onsite', 'hybrid'] as const
export const SOCIAL_PLATFORMS = [
  'github', 'linkedin', 'instagram', 'x', 'youtube', 'tiktok', 'facebook',
  'behance', 'dribbble', 'medium', 'website', 'other',
] as const
export const EXPERIENCE_GROUPS = ['work', 'organization'] as const
export const EXPERIENCE_TYPES = [
  'full_time', 'part_time', 'internship', 'freelance', 'contract',
  'organization', 'committee', 'volunteer',
] as const
export const ACHIEVEMENT_TYPES = ['certificate', 'award', 'badge'] as const
export const ACHIEVEMENT_CATEGORIES = [
  'web', 'mobile', 'data_ai', 'design', 'cloud', 'programming', 'soft_skill', 'other',
] as const

/** Platform artikel Blog eksternal (field `platform`). */
export const BLOG_PLATFORMS = ['medium', 'devto', 'linkedin', 'other'] as const

/**
 * Menu situs. Urutan di sini = urutan di sidebar. Path tanpa prefiks locale.
 * `home` selalu aktif; sisanya bisa dimatikan lewat data `navigation`.
 */
export const NAV_ITEMS = [
  { key: 'home', path: '/', icon: 'house' },
  { key: 'about', path: '/about', icon: 'user' },
  { key: 'experience', path: '/experience', icon: 'briefcase' },
  { key: 'projects', path: '/projects', icon: 'folder-kanban' },
  { key: 'achievements', path: '/achievements', icon: 'award' },
  { key: 'contact', path: '/contact', icon: 'mail' },
  { key: 'blog', path: '/blog', icon: 'notebook-pen' },
] as const

export type NavKey = (typeof NAV_ITEMS)[number]['key']

/** Nilai bawaan bila data `navigation` belum mengatur sebuah menu. Blog default mati. */
export const DEFAULT_NAVIGATION: Record<Exclude<NavKey, 'home'>, boolean> = {
  about: true,
  experience: true,
  projects: true,
  achievements: true,
  contact: true,
  blog: false,
}

export const LIMITS = {
  titleMax: 120,
  slugMax: 80,
  shortDescriptionMax: 160,
  altTextMax: 160,
  featuredMax: 6,
  /** Kartu "Proyek Unggulan" di Beranda. */
  homeFeaturedMax: 4,
  galleryMax: 12,
  headlineMax: 300,
  shortBioMax: 900,
  summaryMax: 300,
  rolesMax: 10,
  focusAreasMax: 8,
  socialsMax: 15,
  tagsMax: 10,
  relatedMax: 3,
  techVisibleMax: 30,
  projectsPerPage: 12,
  /* Field khusus proyek per bidang. */
  problemMax: 600,
  longTextMax: 1500,
  listItemMax: 200,
  featuresMax: 12,
  endpointsMax: 20,
  projectImagesMax: 8,
  metricsMax: 8,
  searchDebounceMs: 300,
} as const

/** Ditegakkan oleh `scripts/images-check.ts`. */
export const IMAGE_LIMITS = {
  /** Gambar yang dikelola manual di `public/images/`. */
  maxBytes: 500 * 1024,
  /**
   * Unggahan admin di `public/uploads/`. Sveltia mengompres ke WebP ±2000px q85,
   * hasilnya bisa melewati 500 KB untuk foto ramai, jadi batasnya lebih longgar.
   */
  uploadMaxBytes: 900 * 1024,
  /** CV di `public/uploads/cv/`. */
  pdfMaxBytes: 5 * 1024 * 1024,
  maxLongEdgePx: 3000,
  formats: ['webp', 'avif'] as const,
  /** Logo tech di `public/images/tech/*.svg`. */
  svgMaxBytes: 20 * 1024,
  cardAspect: 16 / 9,
  /** Toleransi rasio, mengakomodasi pembulatan. */
  cardAspectTolerance: 0.02,
} as const
