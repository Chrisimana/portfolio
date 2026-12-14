import type { Browser, Page } from 'playwright-core'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { baseURL, gotoHydrated, launchBrowser, openPage, waitForPage } from './browser'
import { PAGES } from './pages'

/**
 * Semua blok konten di <main> sejajar kiri DAN kanan dengan kontainer halaman: paragraf
 * (type-body), callout, daftar fitur, dan isi markdown (content-body) memakai lebar penuh,
 * sama dengan slider, gambar, dan kartu. Tidak ada lagi pembatas lebar baris (dulu 68ch).
 */
const WIDTHS = [360, 768, 1280] as const
const TARGETS = [...PAGES, { name: '404', path: '/halaman-yang-tidak-ada' }]

/**
 * Elemen yang sengaja lebih sempit dari kontainer: kolom pencarian (kontrol form) dan grid
 * dengan satu kartu proyek (kartu tidak direntang selebar halaman).
 */
const ALLOWED_NARROW = ['sm:max-w-xs', 'max-w-md']

interface Audit {
  /** Lebar konten kontainer (tanpa padding). */
  container: number
  /** Blok yang induknya selebar kontainer tetapi blok itu sendiri lebih sempit / bergeser. */
  narrow: string[]
  /** Tepi blok teks terhadap kontainer (selisih px kiri, kanan). */
  text: Array<{ el: string, dl: number, dr: number }>
}

/** Dijalankan di browser. */
function audit(allowed: string[]): Audit {
  const main = document.querySelector('#main') as HTMLElement
  const ms = getComputedStyle(main)
  const mr = main.getBoundingClientRect()
  const cL = mr.left + Number.parseFloat(ms.paddingLeft)
  const cR = mr.right - Number.parseFloat(ms.paddingRight)
  const contentBox = (el: Element) => {
    const r = el.getBoundingClientRect()
    const s = getComputedStyle(el)
    return {
      l: r.left + Number.parseFloat(s.paddingLeft) + Number.parseFloat(s.borderLeftWidth),
      r: r.right - Number.parseFloat(s.paddingRight) - Number.parseFloat(s.borderRightWidth),
    }
  }
  const spansContainer = (el: Element) => {
    const b = contentBox(el)
    return Math.abs(b.l - cL) <= 1 && Math.abs(b.r - cR) <= 1
  }
  const label = (el: Element) => `${el.tagName.toLowerCase()}.${[...el.classList].slice(0, 3).join('.')} "${(el.textContent ?? '').trim().slice(0, 30)}"`

  const narrow: string[] = []
  for (const el of main.querySelectorAll('*')) {
    const s = getComputedStyle(el)
    const parent = el.parentElement!
    const ps = getComputedStyle(parent)
    if (s.display === 'none' || s.position === 'absolute' || s.position === 'fixed' || el.closest('dialog')) continue
    if (!['block', 'flex', 'grid', 'list-item', 'table', 'flow-root'].includes(s.display)) continue
    // Hanya anak yang semestinya merentang selebar induk (aliran blok atau flex kolom).
    const stacks = ['block', 'flow-root', 'list-item'].includes(ps.display)
      || (ps.display === 'flex' && ps.flexDirection === 'column' && ps.alignItems === 'normal')
    if (!stacks || !spansContainer(parent)) continue
    const r = el.getBoundingClientRect()
    if (!r.width || allowed.some(cls => el.classList.contains(cls))) continue
    if (r.right < cR - 1 || r.left > cL + 1) narrow.push(label(el))
  }

  const text = [...main.querySelectorAll('.type-body, .content-body, .content-body > p, .content-body > ul')]
    .filter(el => spansContainer(el.parentElement!) && getComputedStyle(el).display !== 'none')
    .map((el) => {
      const r = el.getBoundingClientRect()
      return { el: label(el), dl: Math.round(r.left - cL), dr: Math.round(cR - r.right) }
    })
  return { container: Math.round(cR - cL), narrow, text }
}

describe('lebar konten sejajar kiri dan kanan dengan kontainer', () => {
  let browser: Browser

  beforeAll(async () => {
    browser = await launchBrowser()
  })
  afterAll(async () => {
    await browser?.close()
  })

  for (const width of WIDTHS) {
    it(`tidak ada blok konten yang lebih sempit dari kontainer di semua halaman (${width}px)`, async () => {
      const page = await openPage(browser, { viewport: { width, height: 900 } })
      const problems: string[] = []
      for (const { name, path } of TARGETS) {
        await gotoHydrated(page, `${baseURL()}/id${path}`)
        await waitForPage(page)
        const result = await page.evaluate(audit, ALLOWED_NARROW)
        problems.push(...result.narrow.map(n => `${name}: ${n}`))
      }
      await page.context().close()
      expect(problems).toEqual([])
    })
  }

  /** Halaman yang wajib punya blok teks, dan blok teks itu harus tepat selebar kontainer. */
  const TEXT_PAGES = [
    { name: 'detail proyek', path: '/projects/toko-hijau', min: 4 },
    { name: 'Beranda', path: '', min: 2 },
    { name: 'Tentang', path: '/about', min: 2 },
    { name: 'Blog', path: '/blog', min: 1 },
    { name: 'detail Blog', path: '/blog/catatan-nuxt', min: 2 },
  ]

  async function check(page: Page, path: string, min: number) {
    await gotoHydrated(page, `${baseURL()}/id${path}`)
    await waitForPage(page)
    const { text, container } = await page.evaluate(audit, ALLOWED_NARROW)
    expect(text.length).toBeGreaterThanOrEqual(min)
    for (const block of text) expect({ ...block, dl: Math.abs(block.dl), dr: Math.abs(block.dr) }).toEqual({ el: block.el, dl: 0, dr: 0 })
    return container
  }

  for (const width of WIDTHS) {
    it(`blok teks tepat selebar kontainer: detail proyek, Beranda, Tentang, Blog (${width}px)`, async () => {
      const page = await openPage(browser, { viewport: { width, height: 900 } })
      for (const { path, min } of TEXT_PAGES) await check(page, path, min)

      // Di detail proyek, tepi kanan paragraf sama dengan tepi kanan slider galeri.
      await gotoHydrated(page, `${baseURL()}/id/projects/toko-hijau`)
      const edges = await page.evaluate(() => {
        const right = (el: Element | null) => (el ? Math.round(el.getBoundingClientRect().right) : null)
        return {
          slider: right(document.querySelector('[aria-roledescription="carousel"]')),
          callout: right(document.querySelector('#main p.border-l-4')),
          body: right(document.querySelector('#main .content-body')),
        }
      })
      expect(edges.slider).not.toBeNull()
      expect(edges.callout).toBe(edges.slider)
      expect(edges.body).toBe(edges.slider)
      await page.context().close()
    })
  }
})
