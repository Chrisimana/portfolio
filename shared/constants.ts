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

/* ---------- Media sosial ---------- */

/** Grup platform: menentukan urutan opsi di admin dan awalan labelnya ("Profesional · Kaggle"). */
export const SOCIAL_GROUPS = {
  'professional': 'Profesional',
  'writing': 'Menulis',
  'design': 'Desain, seni, dan foto',
  '3d': '3D',
  'game': 'Game',
  'video': 'Video',
  'social': 'Sosial',
  'messaging': 'Pesan',
  'other': 'Lainnya',
} as const
export type SocialGroup = keyof typeof SOCIAL_GROUPS

export interface SocialPlatformDef {
  /** Nilai enum yang disimpan di content/settings/site.json (kebab-case). */
  value: string
  /** Nama merek. Untuk `website`/`other` ini label admin; tampilan situs memakai i18n `enums.social.*`. */
  label: string
  group: SocialGroup
  /** Nama ikon di app/components/ui/iconRegistry.ts (`brand-*` = Simple Icons). */
  icon: string
  /**
   * Warna merek (hex) untuk kotak ikon di kartu Kontak.
   * `neutral` = merek hitam/putih: memakai warna teks tema agar terlihat di mode terang dan gelap.
   * `accent`/`plain` = bukan merek (Situs web / Lainnya).
   */
  color: `#${string}` | 'neutral' | 'accent' | 'plain'
}

/**
 * Satu-satunya daftar platform media sosial. Dibaca oleh schema zod (enum), check:cms
 * (opsi admin harus sama persis: nilai, label, urutan), sidebar, dan kartu Kontak.
 * Urutan di sini = urutan opsi di admin. Warna dari Simple Icons, kecuali yang ditandai.
 */
export const SOCIAL_PLATFORMS = [
  { value: 'linkedin', label: 'LinkedIn', group: 'professional', icon: 'linkedin', color: '#0a66c2' },
  { value: 'github', label: 'GitHub', group: 'professional', icon: 'brand-github', color: 'neutral' },
  { value: 'gitlab', label: 'GitLab', group: 'professional', icon: 'brand-gitlab', color: '#fc6d26' },
  { value: 'kaggle', label: 'Kaggle', group: 'professional', icon: 'brand-kaggle', color: '#20beff' },
  { value: 'hugging-face', label: 'Hugging Face', group: 'professional', icon: 'brand-hugging-face', color: '#ffd21e' },
  { value: 'medium', label: 'Medium', group: 'writing', icon: 'brand-medium', color: 'neutral' },
  { value: 'dev-to', label: 'Dev.to', group: 'writing', icon: 'brand-dev-to', color: 'neutral' },
  { value: 'hashnode', label: 'Hashnode', group: 'writing', icon: 'brand-hashnode', color: '#2962ff' },
  { value: 'substack', label: 'Substack', group: 'writing', icon: 'brand-substack', color: '#ff6719' },
  { value: 'wattpad', label: 'Wattpad', group: 'writing', icon: 'brand-wattpad', color: '#ff500a' },
  { value: 'behance', label: 'Behance', group: 'design', icon: 'brand-behance', color: '#1769ff' },
  { value: 'dribbble', label: 'Dribbble', group: 'design', icon: 'brand-dribbble', color: '#ea4c89' },
  { value: 'artstation', label: 'ArtStation', group: 'design', icon: 'brand-artstation', color: '#13aff0' },
  { value: 'deviantart', label: 'DeviantArt', group: 'design', icon: 'brand-deviantart', color: '#05cc47' },
  { value: 'pixiv', label: 'Pixiv', group: 'design', icon: 'brand-pixiv', color: '#0096fa' },
  { value: 'flickr', label: 'Flickr', group: 'design', icon: 'brand-flickr', color: '#0063dc' },
  { value: 'sketchfab', label: 'Sketchfab', group: '3d', icon: 'brand-sketchfab', color: '#1caad9' },
  { value: 'itch-io', label: 'itch.io', group: 'game', icon: 'brand-itch-io', color: '#fa5c5c' },
  { value: 'steam', label: 'Steam', group: 'game', icon: 'brand-steam', color: 'neutral' },
  { value: 'twitch', label: 'Twitch', group: 'game', icon: 'brand-twitch', color: '#9146ff' },
  { value: 'youtube', label: 'YouTube', group: 'video', icon: 'brand-youtube', color: '#ff0000' },
  { value: 'tiktok', label: 'TikTok', group: 'video', icon: 'brand-tiktok', color: 'neutral' },
  { value: 'instagram', label: 'Instagram', group: 'social', icon: 'brand-instagram', color: '#ff0069' },
  { value: 'threads', label: 'Threads', group: 'social', icon: 'brand-threads', color: 'neutral' },
  { value: 'x', label: 'X (Twitter)', group: 'social', icon: 'brand-x', color: 'neutral' },
  { value: 'facebook', label: 'Facebook', group: 'social', icon: 'brand-facebook', color: '#0866ff' },
  { value: 'discord', label: 'Discord', group: 'messaging', icon: 'brand-discord', color: '#5865f2' },
  { value: 'telegram', label: 'Telegram', group: 'messaging', icon: 'brand-telegram', color: '#26a5e4' },
  { value: 'whatsapp', label: 'WhatsApp', group: 'messaging', icon: 'brand-whatsapp', color: '#25d366' },
  { value: 'website', label: 'Situs web', group: 'other', icon: 'globe', color: 'accent' },
  { value: 'other', label: 'Lainnya', group: 'other', icon: 'link', color: 'plain' },
] as const satisfies readonly SocialPlatformDef[]

export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number]['value']
export const SOCIAL_PLATFORM_VALUES = SOCIAL_PLATFORMS.map(p => p.value) as [SocialPlatform, ...SocialPlatform[]]

/** Label opsi di admin, mis. "Profesional · Kaggle". */
export const socialAdminLabel = (p: SocialPlatformDef) => `${SOCIAL_GROUPS[p.group]} · ${p.label}`

/**
 * Platform pesan: URL-nya bisa berisi nomor telepon (wa.me/62…), jadi situs tidak menampilkan
 * URL mentah sebagai teks dan tidak memasukkannya ke JSON-LD `sameAs`.
 */
export const isMessagingPlatform = (platform: string) =>
  SOCIAL_PLATFORMS.some(p => p.value === platform && p.group === 'messaging')

/**
 * Sidebar menampilkan paling banyak sekian akun: yang dicentang "Tampilkan di sidebar",
 * atau (bila tidak ada yang dicentang) sekian akun teratas. Halaman Kontak menampilkan semuanya.
 */
export const SIDEBAR_SOCIALS_MAX = 5

/** Urutan kartu media sosial di halaman Kontak. Label admin: "Abjad (A–Z)" / "Sesuai urutan daftar". */
export const CONTACT_SOCIAL_ORDERS = ['alphabetical', 'list'] as const
export type ContactSocialOrder = (typeof CONTACT_SOCIAL_ORDERS)[number]
/** Urutan = urutan tab di halaman Pengalaman. */
export const EXPERIENCE_GROUPS = ['work', 'organization', 'program'] as const
export type ExperienceGroup = (typeof EXPERIENCE_GROUPS)[number]
export const EXPERIENCE_TYPES = [
  'full_time', 'part_time', 'internship', 'freelance', 'contract',
  'organization', 'committee', 'volunteer',
  'bootcamp', 'community_service',
] as const
export type ExperienceType = (typeof EXPERIENCE_TYPES)[number]
/**
 * Tipe khusus kelompok "Program & Pengabdian" (bootcamp, KKN/Inovasi Sosial). Hanya boleh dipakai
 * di kelompok `program`, dan kelompok `program` hanya menerima tipe ini.
 */
export const PROGRAM_EXPERIENCE_TYPES = ['bootcamp', 'community_service'] as const satisfies readonly ExperienceType[]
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
