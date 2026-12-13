import type { Browser, Page } from 'playwright-core'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { baseURL, gotoHydrated, launchBrowser, openPage } from './browser'
import { EXPECTED_ORGANIZATION_ORDER } from './config'

const selectedTab = (page: Page) => page.getByRole('tab', { selected: true })
const visibleTitles = (page: Page) =>
  page.locator('[role="tabpanel"]:visible h3').allTextContents().then(list => list.map(s => s.trim()))

describe('halaman Pengalaman', () => {
  let browser: Browser

  beforeAll(async () => {
    browser = await launchBrowser()
  })
  afterAll(async () => {
    await browser?.close()
  })

  it('HTML prerender sudah menandai tab pertama yang berisi, tanpa tab kosong', async () => {
    const html = await (await fetch(`${baseURL()}/id/experience`)).text()
    const tabs = [...html.matchAll(/<button[^>]*role="tab"[^>]*>/g)].map(m => m[0])
    expect(tabs).toHaveLength(2) // Organisasi + Program; "Kerja / Magang (0)" disembunyikan.
    expect(html).not.toContain('Kerja / Magang')
    const selected = tabs.filter(tag => tag.includes('aria-selected="true"'))
    expect(selected).toHaveLength(1)
    expect(selected[0]).toContain('-tab-organization')
  })

  it('setelah reload & hydration: tab aktif benar, kartu sesuai, urutan terbaru dulu', async () => {
    const page = await openPage(browser)
    await gotoHydrated(page, `${baseURL()}/id/experience`)
    await page.reload()
    await gotoHydrated(page, `${baseURL()}/id/experience`)
    expect(await selectedTab(page).textContent()).toContain('Organisasi / Kepanitiaan (3)')
    expect(await page.getByRole('tab').allTextContents()).toEqual([
      expect.stringContaining('Organisasi / Kepanitiaan (3)'),
      expect.stringContaining('Program & Pengabdian (2)'),
    ])
    expect(await visibleTitles(page)).toEqual(EXPECTED_ORGANIZATION_ORDER)

    await page.getByRole('tab', { name: /Program & Pengabdian/ }).click()
    expect(await visibleTitles(page)).toEqual(['Peserta Bootcamp', 'Peserta Inovasi Sosial'])
    expect(await page.locator('[role="tabpanel"]:visible').textContent()).toMatch(/Bootcamp[\s\S]*Pengabdian Masyarakat/)
    expect(page.url()).toContain('tab=program')
    await page.context().close()
  })

  it('?tab= dihormati; tab kosong/tidak dikenal jatuh ke tab pertama yang berisi', async () => {
    const page = await openPage(browser)
    await gotoHydrated(page, `${baseURL()}/en/experience?tab=program`)
    await expect.poll(() => selectedTab(page).textContent()).toContain('Programs & Community Service (2)')
    for (const tab of ['work', 'nope']) {
      await gotoHydrated(page, `${baseURL()}/en/experience?tab=${tab}`)
      expect(await selectedTab(page).textContent()).toContain('Organization / Committee (3)')
    }
    await page.context().close()
  })

  it.each([360, 768, 1280])('baris tab tanpa scrollbar di %ipx', async (width) => {
    const page = await openPage(browser, { viewport: { width, height: 800 } })
    await gotoHydrated(page, `${baseURL()}/id/experience`)
    const box = await page.getByRole('tablist').evaluate((el: HTMLElement) => ({
      overflowY: getComputedStyle(el).overflowY,
      scrollHeight: el.scrollHeight,
      clientHeight: el.clientHeight,
      scrollbarH: el.offsetHeight - el.clientHeight,
      scrollbarW: el.offsetWidth - el.clientWidth,
    }))
    expect(box.overflowY).toBe('hidden')
    expect(box.scrollHeight).toBeLessThanOrEqual(box.clientHeight)
    expect(box.scrollbarH).toBe(0)
    expect(box.scrollbarW).toBe(0)
    await page.context().close()
  })

  it('logo tidak terpotong: object-fit contain dan gambar lebar tetap lebar', async () => {
    const page = await openPage(browser)
    await gotoHydrated(page, `${baseURL()}/id/experience`)
    const img = page.locator('[data-logo-tile] img').first()
    await img.scrollIntoViewIfNeeded()
    await expect.poll(() => img.evaluate(el => (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth > 0)).toBe(true)
    const info = await img.evaluate((el) => {
      const i = el as HTMLImageElement
      return { fit: getComputedStyle(i).objectFit, ratio: i.naturalWidth / i.naturalHeight, src: i.currentSrc }
    })
    expect(info.fit).toBe('contain')
    expect(info.src).toContain('fit_inside')
    expect(info.ratio).toBeGreaterThan(1.5) // 16:9, bukan dipotong jadi 1:1.
    await page.context().close()
  })
})
