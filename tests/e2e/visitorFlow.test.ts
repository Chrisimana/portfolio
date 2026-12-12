import type { Browser, Page } from 'playwright-core'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { baseURL, gotoHydrated, launchBrowser, navigate, openPage } from './browser'
import { FIXTURE_FOCUS_AREAS } from './config'

describe('alur pengunjung', () => {
  let browser: Browser
  let page: Page
  const h1 = () => page.getByRole('heading', { level: 1 })

  beforeAll(async () => {
    browser = await launchBrowser()
    page = await openPage(browser)
  })
  afterAll(async () => {
    await browser?.close()
  })

  it('badge di bawah bio Beranda memakai Bidang, bukan Peran', async () => {
    for (const [lang, label] of [['id', 'Bidang'], ['en', 'Focus areas']] as const) {
      await gotoHydrated(page, `${baseURL()}/${lang}`)
      const badges = page.locator('main').getByRole('list', { name: label }).getByRole('listitem')
      expect((await badges.allTextContents()).map(s => s.trim())).toEqual(FIXTURE_FOCUS_AREAS[lang])
      // Peran tetap hanya di animasi ketik sidebar, tidak lagi jadi badge.
      expect(await page.locator('main').getByText('Data Scientist', { exact: true }).count()).toBe(0)
    }
  })

  it('homepage terbuka dan menautkan ke daftar project', async () => {
    await gotoHydrated(page, `${baseURL()}/id`)
    expect(await page.title()).toMatch(/\S/)
    await h1().waitFor()

    const link = page.locator('aside').getByRole('link', { name: 'Proyek', exact: true })
    expect(await navigate(page, () => link.click(), /\/id\/projects$/)).toBe('Semua Proyek')
  })

  it('daftar menampilkan filter kategori (7 bidang fikstur aktif)', async () => {
    const group = page.getByRole('group', { name: 'Saring per kategori', exact: true })
    await group.waitFor()
    // "Semua" + ketujuh bidang
    expect(await group.getByRole('button').count()).toBe(8)
    expect(await page.getByRole('article').count()).toBe(9)
  })

  it('pencarian menyaring daftar dan menyimpan kata kunci di URL', async () => {
    await page.locator('#project-search').fill('cuaca')
    await page.waitForURL(/[?&]q=cuaca/, { timeout: 8000 })
    await expect.poll(() => page.getByRole('article').count(), { timeout: 8000 }).toBe(1)
    expect(await page.getByRole('article').first().textContent()).toMatch(/cuaca/i)
  })

  it('membuka halaman detail project', async () => {
    const link = page.getByRole('article').getByRole('link', { name: /lihat proyek/i })
    expect(await navigate(page, () => link.click(), /\/id\/projects\/panel-cuaca$/)).toContain('Panel Cuaca Kota')
    expect(await page.locator('main img').first().isVisible()).toBe(true)
  })

  it('ganti bahasa mempertahankan halaman (slug sama, konten EN)', async () => {
    await page.locator('aside').getByRole('link', { name: 'EN', exact: true }).click()
    await page.waitForURL(/\/en\/projects\/panel-cuaca$/)
    await expect.poll(() => page.locator('h1').allTextContents(), { timeout: 8000 })
      .toEqual([expect.stringContaining('City Weather Panel')])
  })

  it('ganti tema membalik <html data-theme> dan bertahan setelah reload', async () => {
    const before = await page.locator('html').getAttribute('data-theme')
    await page.locator('aside').getByRole('button', { name: /theme|tema/i }).click()
    await expect
      .poll(() => page.locator('html').getAttribute('data-theme'), { timeout: 8000 })
      .not.toBe(before)

    const after = await page.locator('html').getAttribute('data-theme')
    await page.reload({ waitUntil: 'domcontentloaded' })
    expect(await page.locator('html').getAttribute('data-theme')).toBe(after)
  })
})
