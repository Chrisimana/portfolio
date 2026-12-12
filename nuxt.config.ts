import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import process from 'node:process'
import tailwindcss from '@tailwindcss/vite'
import matter from 'gray-matter'

// URL kanonik situs untuk canonical, sitemap, hreflang, dan Open Graph.
// Diambil dari env NUXT_PUBLIC_SITE_URL bila di-set (mis. saat memakai domain
// kustom); kalau kosong, jatuh ke subdomain gratis Cloudflare Pages di bawah.
// GANTI DEFAULT_SITE_URL bila nama proyek Pages-mu berbeda.
const DEFAULT_SITE_URL = 'https://chrisimana.pages.dev'
const SITE_URL = process.env.NUXT_PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_URL

function assertSiteUrl(): void {
  if (!process.env.NUXT_PUBLIC_SITE_URL?.trim()) {
    console.warn(
      `\n[config] NUXT_PUBLIC_SITE_URL kosong — memakai default ${DEFAULT_SITE_URL}.\n`
      + 'Set env ini di Cloudflare Pages saat memakai domain kustom.\n',
    )
  }
}

/** Entri yang punya halaman detail sendiri: `published: true` dan bukan artikel eksternal. */
function isPublishedFile(file: string): boolean {
  try {
    const { data } = matter(readFileSync(file, 'utf8'))
    return data.published === true && !data.externalUrl
  }
  catch {
    return false
  }
}

/** Kunci menu yang bisa dimatikan (lihat NAV_ITEMS di shared/constants.ts). */
const TOGGLEABLE_MENUS = ['about', 'experience', 'projects', 'achievements', 'contact', 'blog'] as const

/**
 * Status menu dari `content/settings/site.json` (`navigation`), dibaca saat build.
 * Tidak diatur = aktif, kecuali blog. Dipakai middleware 404 dan filter prerender.
 */
function readNavigation(): Record<string, boolean> {
  let fromData: Record<string, unknown> = {}
  try {
    fromData = JSON.parse(readFileSync(join(process.cwd(), 'content', 'settings', 'site.json'), 'utf8'))?.navigation ?? {}
  }
  catch {
    // site.json rusak/tidak ada: validate.ts yang melaporkan.
  }
  return Object.fromEntries(
    TOGGLEABLE_MENUS.map(key => [key, typeof fromData[key] === 'boolean' ? fromData[key] as boolean : key !== 'blog']),
  )
}

const NAVIGATION = readNavigation()

/**
 * Route detail `/<locale>/<urlPath>/<slug>` untuk setiap entri `published: true`
 * di `content/<locale>/<collection>/`. Versi EN hanya bila file EN-nya ada & published.
 */
function publishedRoutes(collection: string, urlPath = collection): string[] {
  const idDir = join(process.cwd(), 'content', 'id', collection)
  const enDir = join(process.cwd(), 'content', 'en', collection)
  if (!existsSync(idDir)) return []

  const routes: string[] = []
  for (const entry of readdirSync(idDir)) {
    if (!entry.endsWith('.md') || !isPublishedFile(join(idDir, entry))) continue
    const slug = entry.replace(/\.md$/, '')
    routes.push(`/id/${urlPath}/${slug}`)
    const enFile = join(enDir, entry)
    if (existsSync(enFile) && isPublishedFile(enFile)) routes.push(`/en/${urlPath}/${slug}`)
  }
  return routes
}

/** Semua halaman detail yang diprerender (hanya untuk menu yang aktif). */
function detailRoutes(): string[] {
  return (['projects', 'blog'] as const)
    .filter(key => NAVIGATION[key])
    .flatMap(key => publishedRoutes(key))
}

/** Halaman (dan sub-halaman) menu yang dimatikan: tidak diprerender sama sekali. */
function disabledPrefixes(): string[] {
  return TOGGLEABLE_MENUS
    .filter(key => !NAVIGATION[key])
    .flatMap(key => [`/id/${key}`, `/en/${key}`])
}

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/content',
    '@nuxt/eslint',

    (_inlineOptions, nuxt) => {
      if (nuxt.options.image) {
        nuxt.options.image.provider = nuxt.options.dev ? 'ipx' : 'ipxStatic'
      }
    },
    '@nuxt/image',
    '@nuxtjs/i18n',

    (_inlineOptions, nuxt) => {
      if (!nuxt.options.dev && !nuxt.options._prepare && !nuxt.options.test) {
        nuxt.options.nitro.preset = 'cloudflare_pages'
      }
      nuxt.hook('build:before', () => {
        if (nuxt.options.dev || nuxt.options._prepare || nuxt.options.test) return
        assertSiteUrl()
      })
    },
  ],

  // Nama komponen tanpa prefiks path.
  components: [
    { path: '~/components', pathPrefix: false },
  ],

  devtools: { enabled: true },

  app: {
    // Fade + geser halus antarhalaman; CSS di main.css, dimatikan saat reduced-motion.
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      // `lang` HTML dikelola @nuxtjs/i18n per route (useLocaleHead di app.vue).
      // Skrip inline di <head> menyetel data-theme SEBELUM halaman dirender
      // (anti-FOUC): pilihan manual di localStorage, kalau kosong ikut sistem.
      script: [
        {
          innerHTML:
            'try{var s=localStorage.getItem("theme"),'
            + 't=s==="dark"||s==="light"?s:matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light";'
            + 'document.documentElement.setAttribute("data-theme",t)}'
            + 'catch(e){document.documentElement.setAttribute("data-theme","light")}',
          tagPosition: 'head',
        },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      ],
    },
  },

  css: ['~/assets/css/main.css'],

  content: {
    experimental: { nativeSqlite: true },
  },

  runtimeConfig: {
    public: {
      siteUrl: SITE_URL,
      analyticsToken: '',
      // Status menu saat build, untuk middleware `navigation.global.ts`.
      navigation: NAVIGATION,
    },
  },

  devServer: {
    host: '0.0.0.0',
  },

  features: {
    inlineStyles: true,
  },
  compatibilityDate: '2026-09-04',

  nitro: {
    // `i18n` strategy 'prefix' tak punya route `/` — arahkan root ke locale
    // default. Ditulis ke `dist/_redirects` oleh preset cloudflare_pages.
    routeRules: {
      '/': { redirect: '/id' },
    },
    prerender: {
      crawlLinks: true,
      routes: [
        '/search-index/id.json',
        '/search-index/en.json',
        '/global-data.json',
        '/robots.txt',
        '/sitemap.xml',
      ],
    },
  },

  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: ['lucide-vue-next'],
    },
  },

  typescript: {
    strict: true,
    tsConfig: {
      include: ['../tests/unit/**/*', '../tests/e2e/**/*', '../vitest.config.ts'],
    },
  },

  hooks: {
    'nitro:config': (nitroConfig) => {
      nitroConfig.prerender ||= {}
      nitroConfig.prerender.routes = [
        ...(nitroConfig.prerender.routes ?? []),
        ...detailRoutes(),
      ]
      // `nuxt generate` otomatis memprerender semua halaman statis; buang menu yang mati.
      nitroConfig.prerender.ignore = [
        ...(nitroConfig.prerender.ignore ?? []),
        ...disabledPrefixes().map(prefix => new RegExp(`^${prefix}(?:/|$)`)),
      ]
    },
  },

  eslint: {
    config: {
      stylistic: true,
    },
  },

  // dua bahasa, ID default, semua route berprefiks (/id, /en),
  i18n: {
    strategy: 'prefix',
    defaultLocale: 'id',
    locales: [
      { code: 'id', language: 'id-ID', name: 'Indonesia', file: 'id.json' },
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
    ],
    // bukan cookie/deteksi browser, konsisten dengan situs prerender penuh.
    detectBrowserLanguage: false,
    // Dasar URL absolut untuk hreflang & canonical.
    baseUrl: SITE_URL,
  },

  image: {
    quality: 72,
  },
})
