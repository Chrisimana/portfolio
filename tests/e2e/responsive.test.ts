import type { Browser } from 'playwright-core'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { baseURL, gotoHydrated, launchBrowser, openPage, waitForPage } from './browser'
import { PAGES } from './pages'

const WIDTHS = [360, 768, 1280] as const

describe('responsif: tanpa scroll horizontal', () => {
  let browser: Browser

  beforeAll(async () => {
    browser = await launchBrowser()
  })
  afterAll(async () => {
    await browser?.close()
  })

  for (const width of WIDTHS) {
    it(`semua halaman di lebar ${width}px`, async () => {
      const page = await openPage(browser, { viewport: { width, height: 800 } })
      const overflowing: string[] = []
      for (const { name, path } of PAGES) {
        await gotoHydrated(page, `${baseURL()}/id${path}`)
        await waitForPage(page)
        const { scroll, client } = await page.evaluate(() => ({
          scroll: document.documentElement.scrollWidth,
          client: document.documentElement.clientWidth,
        }))
        if (scroll > client) overflowing.push(`${name}: ${scroll}px > ${client}px`)
      }
      await page.context().close()
      expect(overflowing).toEqual([])
    })
  }
})
