import { z } from 'zod'
import type { ProjectCategoryValue, ProjectDetailKey } from './constants.ts'
import {
  ACHIEVEMENT_CATEGORIES,
  ACHIEVEMENT_TYPES,
  BLOG_PLATFORMS,
  DASHBOARD_EMBED_HOSTS,
  DESIGN_STAGES,
  DS_TASK_TYPES,
  EXPERIENCE_GROUPS,
  EXPERIENCE_TYPES,
  PROGRAM_EXPERIENCE_TYPES,
  HTTP_METHODS,
  LIMITS,
  MOBILE_PLATFORMS,
  PROJECT_CATEGORIES,
  PROJECT_DETAIL_KEYS,
  PROJECT_LINK_KEYS,
  PROJECT_STATUSES,
  PROJECT_SUBCATEGORIES,
  PROJECT_TYPES,
  CONTACT_SOCIAL_ORDERS,
  SOCIAL_PLATFORM_VALUES,
  TECH_CATEGORIES,
  WORK_MODES,
} from './constants.ts'

export * from './constants.ts'

/*
 * Satu-satunya definisi bentuk data. Dipakai oleh:
 * - content.config.ts (koleksi Nuxt Content),
 * - scripts/validate.ts (menggagalkan build bila konten tidak valid),
 * - public/admin/config.yml harus konsisten dengan aturan wajib/opsional di sini.
 */

/* ---------- Helper ---------- */

const trimmed = z.string().trim()
const bounded = (max: number) =>
  trimmed
    .min(1, { message: 'wajib diisi' })
    .max(max, { message: `maksimal ${max} karakter` })

/** Sveltia/YAML bisa menulis field kosong sebagai "" atau null: anggap tidak diisi. */
const emptyToUndefined = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess(v => (v === '' || v === null ? undefined : v), schema.optional())

/**
 * Objek opsional dari Sveltia (`widget: object`, `required: false`). Bila kotak "Add ..."
 * tidak dicentang, Sveltia menulis `null`: anggap tidak diisi, bukan "wajib diisi".
 */
const optionalObject = <T extends z.ZodTypeAny>(schema: T) => emptyToUndefined(schema)

/** SEO halaman (proyek, profil). Opsional; kosong = judul & deskripsi biasa. */
const seoSchema = optionalObject(
  z
    .object({
      title: emptyToUndefined(trimmed.max(LIMITS.titleMax)),
      description: emptyToUndefined(trimmed.max(LIMITS.shortDescriptionMax)),
    })
    .partial(),
)

/** Daftar opsional: null / tidak ada → []. */
const optionalList = <T extends z.ZodTypeAny>(item: T, max?: number) => {
  const list = max ? z.array(item).max(max, { message: `maksimal ${max} item` }) : z.array(item)
  return z.preprocess(v => (v === null || v === undefined || v === '' ? [] : v), list)
}

const httpUrl = trimmed
  .url({ message: 'URL tidak valid' })
  .refine(u => /^https?:\/\//i.test(u), { message: 'hanya URL http/https yang diizinkan' })

const httpsUrl = trimmed
  .url({ message: 'URL tidak valid' })
  .refine(u => /^https:\/\//i.test(u), { message: 'hanya URL https yang diizinkan' })

const publicAssetPath = trimmed.regex(
  /^\/[\w\-./]+\.(?:webp|avif|png|jpe?g|svg)$/i,
  { message: 'harus path gambar di dalam /public, mis. /uploads/projects/slug/cover.webp' },
)

/** Path file CV di /public (PDF) atau URL http(s) ke file di luar situs. */
const cvLink = z.union([
  trimmed.regex(/^\/[\w\-./]+\.pdf$/i, { message: 'harus path PDF di /public, mis. /uploads/cv/cv.pdf' }),
  httpUrl,
])

// YAML memparse `2026-03-14` menjadi Date. Normalkan kembali ke string YYYY-MM-DD.
// Sveltia kadang menulis `2026-03-14T00:00:00.000Z`: potong ke tanggalnya saja.
const isoDate = z.preprocess(
  (v) => {
    if (v instanceof Date) return v.toISOString().slice(0, 10)
    if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(v)) return v.slice(0, 10)
    return v
  },
  z.string({ required_error: 'wajib diisi (format YYYY-MM-DD)' })
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'format tanggal harus YYYY-MM-DD' }),
)

const slugValue = trimmed.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
  message: 'slug harus huruf kecil, angka, dan tanda hubung (mis. vue-router)',
})

const altText = trimmed
  .min(1, { message: 'teks alternatif (alt) wajib diisi' })
  .max(LIMITS.altTextMax, { message: `alt maksimal ${LIMITS.altTextMax} karakter` })

const imageObject = z.object({
  src: publicAssetPath,
  alt: altText,
})

const techRefs = optionalList(slugValue)

/** `end` kosong = masih berjalan. Bila diisi, tidak boleh sebelum `start`. */
const endNotBeforeStart = (d: { start: string, end?: string }) => !d.end || d.end >= d.start
const endMessage = { message: 'tanggal selesai tidak boleh sebelum tanggal mulai', path: ['end'] }

/* ---------- Pengaturan situs (content/settings/site.json, tanpa terjemahan) ---------- */

export const socialLinkSchema = z.object({
  platform: z.enum(SOCIAL_PLATFORM_VALUES),
  url: httpsUrl,
  /** Teks tampilan; kosong = nama platform. Wajib bila platform = Lainnya. */
  label: emptyToUndefined(trimmed.max(40)),
  /** Tampil sebagai ikon di sidebar (maks. SIDEBAR_SOCIALS_MAX; kelebihannya hanya diperingatkan). */
  showInSidebar: z.boolean().default(false),
}).superRefine((link, ctx) => {
  if (link.platform === 'other' && !link.label) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['label'],
      message: 'wajib diisi bila platform = Lainnya (nama situsnya tidak bisa ditebak)',
    })
  }
})

export const navigationSchema = z.object({
  about: z.boolean().default(true),
  experience: z.boolean().default(true),
  projects: z.boolean().default(true),
  achievements: z.boolean().default(true),
  contact: z.boolean().default(true),
  blog: z.boolean().default(false),
})

export const siteSchema = z.object({
  name: bounded(80),
  /** Foto profil. Kosong = inisial nama. */
  photo: emptyToUndefined(z.object({
    src: publicAssetPath,
    alt: emptyToUndefined(altText),
  })),
  email: emptyToUndefined(trimmed.email({ message: 'alamat email tidak valid' })),
  /** Kosong = tombol unduh CV disembunyikan. */
  cvUrl: emptyToUndefined(cvLink),
  socials: optionalList(socialLinkSchema, LIMITS.socialsMax),
  /** Urutan kartu di halaman Kontak. Sidebar selalu mengikuti urutan daftar. */
  contactSocialOrder: z.enum(CONTACT_SOCIAL_ORDERS).default('alphabetical'),
  workModes: optionalList(z.enum(WORK_MODES)),
  navigation: navigationSchema.default({}),
  seo: z.object({
    ogImage: emptyToUndefined(trimmed.regex(/^\/[\w\-./]+\.(?:png|jpe?g|webp)$/i, {
      message: 'harus path gambar PNG/JPG/WebP di /public, mis. /og-default.png',
    })),
  }).default({}),
})

/* ---------- Profil (content/<locale>/settings/profile.md, diterjemahkan) ---------- */
// Isi markdown file = bio lengkap.

export const languageSkillSchema = z.object({
  name: bounded(40),
  /** Mis. "Penutur asli", "Menengah (B1)". */
  level: emptyToUndefined(trimmed.max(40)),
})

export const profileSchema = z.object({
  roles: z
    .array(bounded(60))
    .min(1, { message: 'minimal satu peran' })
    .max(LIMITS.rolesMax, { message: `maksimal ${LIMITS.rolesMax} peran` }),
  /** Badge di bawah bio Beranda. Kosong = Beranda memakai `roles`. */
  focusAreas: optionalList(bounded(60), LIMITS.focusAreasMax),
  location: emptyToUndefined(trimmed.max(80)),
  headline: bounded(LIMITS.headlineMax),
  shortBio: bounded(LIMITS.shortBioMax),
  languages: optionalList(languageSkillSchema, 10),
  seo: seoSchema,
})

/* ---------- Teknologi (content/technologies/<slug>.json) ---------- */

export const technologySchema = z.object({
  /** Harus sama dengan nama file. Dipakai proyek & pengalaman sebagai referensi. */
  slug: slugValue,
  name: bounded(60),
  category: z.enum(TECH_CATEGORIES),
  /** Logo SVG/WebP. Kosong = ubin inisial. */
  logo: emptyToUndefined(publicAssetPath),
  /** Tampil di "Keahlian" Beranda. */
  main: z.boolean().default(false),
  /*
   * Tidak ada field `order` dan `url` ("Situs resmi"): teknologi selalu diurutkan abjad
   * menurut nama (app/utils/techSort.ts), dan tautan situs resmi tidak ditampilkan di mana pun.
   * File lama yang masih punya kedua field itu tetap lolos karena z.object membuang key yang
   * tidak dikenal (nilainya tidak divalidasi).
   */
  /** false = disembunyikan dari situs, tapi tetap bisa direferensikan proyek. */
  visible: z.boolean().default(true),
})

/* ---------- Proyek (content/<locale>/projects/<slug>.md) ---------- */
/*
 * Semua bidang disimpan di folder yang sama. Field bersama ada di tingkat atas,
 * field khusus bidang ada di objek opsional (`web`, `mobile`, `dataAnalysis`,
 * `businessIntelligence`, `dataScience`, `uiUx`). `superRefine` di bawah
 * memastikan objek bidang yang cocok terisi dan objek bidang lain kosong.
 * Bukan discriminated union: Nuxt Content membuat kolom SQLite dari schema ini,
 * dan objek datar + refine sudah terbukti aman.
 */

/** Gambar opsional. Sveltia bisa menulis `{ src: "", alt: "" }` untuk gambar kosong. */
const optionalImage = z.preprocess(
  v => (v === '' || v === null || (typeof v === 'object' && !(v as { src?: unknown }).src) ? undefined : v),
  imageObject.optional(),
)

const optionalText = (max: number) => emptyToUndefined(trimmed.max(max, { message: `maksimal ${max} karakter` }))
const requiredList = <T extends z.ZodTypeAny>(item: T, max: number) =>
  z.array(item)
    .min(1, { message: 'minimal satu item' })
    .max(max, { message: `maksimal ${max} item` })

const listItem = bounded(LIMITS.listItemMax)

const datasetSchema = z.object({
  name: bounded(120),
  source: optionalText(120),
  url: emptyToUndefined(httpUrl),
  /** Teks bebas, mis. "12.000 baris, 18 kolom". */
  size: optionalText(60),
  /** Mis. "Jan 2023 – Des 2024". */
  period: optionalText(60),
})

const insightSchema = z.object({
  title: bounded(120),
  detail: bounded(400),
})

/** Angka yang ditampilkan besar: metrik model, hasil usability testing. */
const metricSchema = z.object({
  name: bounded(40),
  /** Teks agar bisa "0.92", "92%", atau "82/100". Nilai metrik Data Science wajib titik desimal (validate.ts). */
  value: bounded(20),
  description: optionalText(160),
})

const dashboardEmbedUrl = httpUrl.refine(
  (u) => {
    try {
      const url = new URL(u)
      return url.protocol === 'https:' && (DASHBOARD_EMBED_HOSTS as readonly string[]).includes(url.hostname)
    }
    catch {
      return false
    }
  },
  { message: `URL embed harus https dari ${DASHBOARD_EMBED_HOSTS.join(', ')}` },
)

export const webDetailsSchema = z.object({
  problem: bounded(LIMITS.problemMax),
  features: requiredList(listItem, LIMITS.featuresMax),
  /** Frontend/fullstack: highlight UI dan state management. */
  uiHighlights: optionalList(listItem, 8),
  /** Backend/fullstack: ringkasan arsitektur. */
  architecture: optionalText(LIMITS.longTextMax),
  architectureDiagram: optionalImage,
  endpoints: optionalList(z.object({
    method: z.enum(HTTP_METHODS),
    path: bounded(120),
    description: bounded(LIMITS.listItemMax),
  }), LIMITS.endpointsMax),
  database: optionalText(80),
  impact: optionalText(LIMITS.problemMax),
})

export const mobileDetailsSchema = z.object({
  platforms: z.array(z.enum(MOBILE_PLATFORMS)).min(1, { message: 'pilih minimal satu platform' }),
  features: requiredList(listItem, LIMITS.featuresMax),
  /** Arsitektur dan state management. */
  architecture: optionalText(LIMITS.longTextMax),
  /** Ditampilkan dalam bingkai ponsel. */
  screenshots: optionalList(imageObject, LIMITS.projectImagesMax),
  impact: optionalText(LIMITS.problemMax),
})

export const dataAnalysisDetailsSchema = z.object({
  questions: requiredList(listItem, 10),
  dataset: datasetSchema,
  cleaningSteps: optionalList(listItem, 12),
  insights: requiredList(insightSchema, LIMITS.metricsMax),
  recommendations: optionalList(bounded(300), 8),
})

export const businessIntelligenceDetailsSchema = z.object({
  stakeholders: optionalList(bounded(80), 8),
  kpis: requiredList(z.object({ name: bounded(80), description: optionalText(LIMITS.listItemMax) }), 12),
  /** Sumber data dan proses ETL. */
  dataSources: optionalText(LIMITS.longTextMax),
  dataModel: optionalText(LIMITS.longTextMax),
  /** Mis. star schema. */
  dataModelDiagram: optionalImage,
  pages: optionalList(z.object({
    title: bounded(80),
    description: optionalText(300),
    image: optionalImage,
  }), LIMITS.projectImagesMax),
  insights: optionalList(insightSchema, LIMITS.metricsMax),
  /** URL embed publik Power BI / Tableau Public / Looker Studio. */
  embedUrl: emptyToUndefined(dashboardEmbedUrl),
})

export const dataScienceDetailsSchema = z.object({
  problemStatement: bounded(LIMITS.problemMax),
  taskType: z.enum(DS_TASK_TYPES),
  dataset: datasetSchema.omit({ period: true }),
  preprocessing: optionalList(listItem, 12),
  models: optionalList(z.object({ name: bounded(80), notes: optionalText(LIMITS.listItemMax) }), 10),
  selectedModel: optionalText(80),
  metrics: requiredList(metricSchema, LIMITS.metricsMax),
  /** Confusion matrix, kurva, dll. */
  resultImages: optionalList(imageObject, LIMITS.projectImagesMax),
  deployment: optionalText(LIMITS.problemMax),
})

export const uiUxDetailsSchema = z.object({
  problem: bounded(LIMITS.problemMax),
  researchMethods: optionalList(bounded(120), 10),
  personas: optionalList(imageObject, 6),
  userFlows: optionalList(imageObject, 6),
  /** Galeri bertahap: wireframe → high-fidelity. */
  stages: optionalList(z.object({
    stage: z.enum(DESIGN_STAGES),
    description: optionalText(300),
    images: requiredList(imageObject, LIMITS.projectImagesMax),
  }), DESIGN_STAGES.length),
  /** Mis. SUS, success rate. */
  usability: optionalList(metricSchema, LIMITS.metricsMax),
  iterations: optionalList(bounded(300), 10),
})

const linkUrls = Object.fromEntries(
  PROJECT_LINK_KEYS.map(key => [key, emptyToUndefined(httpUrl)]),
) as Record<(typeof PROJECT_LINK_KEYS)[number], ReturnType<typeof emptyToUndefined<typeof httpUrl>>>

export const projectSchema = z
  .object({
    title: bounded(LIMITS.titleMax),
    shortDescription: bounded(LIMITS.shortDescriptionMax),
    category: z.enum(PROJECT_CATEGORIES),
    /** Diperiksa terhadap PROJECT_SUBCATEGORIES di superRefine; bebas untuk `other`. */
    subcategory: bounded(40),
    projectType: z.enum(PROJECT_TYPES),
    status: z.enum(PROJECT_STATUSES),
    /** Peran saya di proyek, mis. "Front-End Developer". */
    role: emptyToUndefined(trimmed.max(80)),
    featured: z.boolean().default(false),
    featuredOrder: emptyToUndefined(z.number().int().positive({ message: 'urutan unggulan harus angka ≥ 1' })),
    start: isoDate,
    /** Kosong = masih berjalan. */
    end: emptyToUndefined(isoDate),
    published: z.boolean(),
    cover: imageObject,
    technologies: z
      .array(slugValue)
      .min(1, { message: 'minimal satu teknologi' }),
    links: optionalObject(
      z
        .object({
          ...linkUrls,
          other: optionalList(z.object({ label: bounded(40), url: httpUrl }), 6),
        })
        .partial(),
    ),
    gallery: optionalList(imageObject, LIMITS.galleryMax),
    web: webDetailsSchema.optional(),
    mobile: mobileDetailsSchema.optional(),
    dataAnalysis: dataAnalysisDetailsSchema.optional(),
    businessIntelligence: businessIntelligenceDetailsSchema.optional(),
    dataScience: dataScienceDetailsSchema.optional(),
    uiUx: uiUxDetailsSchema.optional(),
    seo: seoSchema,
    placeholder: z.boolean().optional(),
  })
  .superRefine((d, ctx) => {
    if (d.featured && typeof d.featuredOrder !== 'number') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'urutan unggulan (featuredOrder) wajib diisi bila proyek unggulan',
        path: ['featuredOrder'],
      })
    }
    if (!endNotBeforeStart(d)) ctx.addIssue({ code: z.ZodIssueCode.custom, ...endMessage })

    for (const issue of projectCategoryIssues(d)) ctx.addIssue({ code: z.ZodIssueCode.custom, ...issue })
  })

/**
 * Aturan per bidang: sub-bidang harus milik bidangnya, objek field khusus bidang
 * ini wajib ada, dan objek bidang lain tidak boleh diisi (mencegah data nyasar
 * saat bidang diganti). Diekspor untuk test.
 */
export function projectCategoryIssues(d: { category: ProjectCategoryValue, subcategory: string } & Partial<Record<ProjectDetailKey, unknown>>): { message: string, path: (string | number)[] }[] {
  const issues: { message: string, path: (string | number)[] }[] = []

  if (d.category !== 'other') {
    const allowed: readonly string[] = PROJECT_SUBCATEGORIES[d.category]
    if (!allowed.includes(d.subcategory)) {
      issues.push({
        message: `sub-bidang "${d.subcategory}" tidak dikenal untuk bidang ${d.category}. Pilihan yang valid: ${allowed.join(', ')}`,
        path: ['subcategory'],
      })
    }
  }

  const own = d.category === 'other' ? undefined : PROJECT_DETAIL_KEYS[d.category]
  for (const [category, key] of Object.entries(PROJECT_DETAIL_KEYS)) {
    if (key === own) {
      if (d[key] === undefined) {
        issues.push({ message: `field khusus bidang ${category} wajib diisi (objek "${key}")`, path: [key] })
      }
    }
    else if (d[key] !== undefined) {
      issues.push({
        message: `objek "${key}" hanya untuk bidang ${category}, padahal proyek ini bidang ${d.category}. Hapus objek ini atau ganti bidangnya`,
        path: [key],
      })
    }
  }
  return issues
}

/* ---------- Pengalaman (content/<locale>/experience/<slug>.md) ---------- */

export const experienceSchema = z
  .object({
    position: bounded(LIMITS.titleMax),
    organization: bounded(LIMITS.titleMax),
    logo: emptyToUndefined(publicAssetPath),
    location: emptyToUndefined(trimmed.max(80)),
    group: z.enum(EXPERIENCE_GROUPS),
    type: z.enum(EXPERIENCE_TYPES),
    mode: emptyToUndefined(z.enum(WORK_MODES)),
    start: isoDate,
    end: emptyToUndefined(isoDate),
    technologies: techRefs,
    published: z.boolean(),
  })
  .refine(endNotBeforeStart, endMessage)
  .superRefine((entry, ctx) => {
    const programType = (PROGRAM_EXPERIENCE_TYPES as readonly string[]).includes(entry.type)
    if (entry.group === 'program' && !programType) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['type'],
        message: `kelompok "Program & Pengabdian" hanya menerima tipe ${PROGRAM_EXPERIENCE_TYPES.join(' / ')}`,
      })
    }
    if (entry.group !== 'program' && programType) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['type'],
        message: `tipe "${entry.type}" hanya untuk kelompok "Program & Pengabdian" (group: program)`,
      })
    }
  })

/* ---------- Pendidikan (content/<locale>/education/<slug>.md) ---------- */

export const educationSchema = z
  .object({
    institution: bounded(LIMITS.titleMax),
    logo: emptyToUndefined(publicAssetPath),
    degree: bounded(60),
    major: emptyToUndefined(trimmed.max(LIMITS.titleMax)),
    /** Teks bebas, mis. "3,85 / 4,00". */
    gpa: emptyToUndefined(trimmed.max(20)),
    start: isoDate,
    end: emptyToUndefined(isoDate),
    location: emptyToUndefined(trimmed.max(80)),
    published: z.boolean(),
  })
  .refine(endNotBeforeStart, endMessage)

/* ---------- Pencapaian (content/<locale>/achievements/<slug>.md) ---------- */

export const achievementSchema = z.object({
  title: bounded(LIMITS.titleMax),
  type: z.enum(ACHIEVEMENT_TYPES),
  issuer: bounded(LIMITS.titleMax),
  category: z.enum(ACHIEVEMENT_CATEGORIES),
  issuedAt: isoDate,
  credentialId: emptyToUndefined(trimmed.max(100)),
  credentialUrl: emptyToUndefined(httpUrl),
  image: imageObject,
  tags: optionalList(bounded(30), LIMITS.tagsMax),
  published: z.boolean(),
})

/* ---------- Blog (content/<locale>/blog/<slug>.md) ---------- */

export const blogSchema = z.object({
  title: bounded(LIMITS.titleMax),
  date: isoDate,
  cover: emptyToUndefined(imageObject),
  summary: bounded(LIMITS.summaryMax),
  tags: optionalList(bounded(30), LIMITS.tagsMax),
  published: z.boolean(),
  /**
   * Artikel di platform lain (mis. Medium). Diisi = kartu di /blog membuka link ini di
   * tab baru, isi markdown boleh kosong, dan halaman /blog/<slug> tidak dibuat.
   */
  externalUrl: emptyToUndefined(httpsUrl),
  platform: z.enum(BLOG_PLATFORMS).default('medium'),
})
