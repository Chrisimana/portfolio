import type { Browser } from 'playwright-core'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { baseURL, gotoHydrated, launchBrowser, openPage, waitForPage } from './browser'
import { PAGES } from './pages'

const WIDTHS = [360, 768, 1280] as const

/** Semua halaman yang memakai kontainer & skala tipografi yang sama, plus 404. */
const TARGETS = [...PAGES, { name: '404', path: '/halaman-yang-tidak-ada' }]

interface Metrics {
  /** Tepi kiri <main> dan elemen pertamanya (konten). */
  contentLeft: number
  contentTop: number
  h1Left: number
  h1Size: string
  h1Weight: string
  /** Gaya paragraf isi pertama (type-body / content-body) bila ada. */
  body?: { size: string, lineHeight: string, color: string, maxWidth: string }
}

describe('konsistensi layout & tipografi antarhalaman', () => {
  let browser: Browser

  beforeAll(async () => {
    browser = await launchBrowser()
  })
  afterAll(async () => {
    await browser?.close()
  })

  for (const width of WIDTHS) {
    it(`tepi kiri, jarak atas, ukuran h1, dan gaya paragraf sama di ${width}px`, async () => {
      const page = await openPage(browser, { viewport: { width, height: 800 } })
      const results: Record<string, Metrics> = {}
      for (const { name, path } of TARGETS) {
        await gotoHydrated(page, `${baseURL()}/id${path}`)
        await waitForPage(page)
        results[name] = await page.evaluate(() => {
          const main = document.querySelector('#main') as HTMLElement
          const first = main.firstElementChild as HTMLElement
          const h1 = main.querySelector('h1') as HTMLElement
          const para = main.querySelector('.type-body, .content-body') as HTMLElement | null
          const cs = (el: Element) => getComputedStyle(el)
          return {
            contentLeft: Math.round(first.getBoundingClientRect().left),
            contentTop: Math.round(first.getBoundingClientRect().top + window.scrollY),
            h1Left: Math.round(h1.getBoundingClientRect().left),
            h1Size: cs(h1).fontSize,
            h1Weight: cs(h1).fontWeight,
            body: para
              ? { size: cs(para).fontSize, lineHeight: cs(para).lineHeight, color: cs(para).color, maxWidth: cs(para).maxWidth }
              : undefined,
          }
        })
      }
      await page.context().close()

      const reference = results.beranda!
      const differing = (pick: (m: Metrics) => unknown) =>
        Object.entries(results).filter(([, m]) => pick(m) !== pick(reference)).map(([n, m]) => `${n}: ${String(pick(m))}`)

      expect(differing(m => m.contentLeft)).toEqual([])
      expect(differing(m => m.contentTop)).toEqual([])
      expect(differing(m => m.h1Left)).toEqual([])
      expect(differing(m => m.h1Size)).toEqual([])
      expect(differing(m => m.h1Weight)).toEqual([])

      // Bio Beranda (type-body) = bio Tentang (content-body) = paragraf halaman lain.
      expect(reference.body).toBeDefined()
      const bodies = Object.entries(results).filter(([, m]) => m.body)
      expect(bodies.length).toBeGreaterThan(5)
      expect(bodies.filter(([, m]) => JSON.stringify(m.body) !== JSON.stringify(reference.body)).map(([n, m]) => `${n}: ${JSON.stringify(m.body)}`)).toEqual([])
    })
  }
})
