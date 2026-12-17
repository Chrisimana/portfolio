import type { Browser, Page } from 'playwright-core'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { baseURL, gotoHydrated, launchBrowser, openPage, waitForPage } from './browser'

/*
 * Proyek per bidang: filter dua tingkat di daftar dan section khusus bidang di
 * halaman detail. Fikstur (satu per bidang) dibuat di globalSetup.ts.
 */

const articles = (page: Page) => page.getByRole('article')
const categoryGroup = (page: Page) => page.getByRole('group', { name: 'Saring per kategori', exact: true })
const subGroup = (page: Page) => page.getByRole('group', { name: 'Saring per sub-bidang', exact: true })
const pill = (page: Page, group: ReturnType<typeof categoryGroup>, label: string) =>
  group.getByRole('button', { name: new RegExp(`^${label}\\s*\\d+$`) })

const section = (page: Page, title: string) =>
  page.getByRole('region', { name: title, exact: true })

describe('filter dua tingkat di daftar proyek', () => {
  let browser: Browser
  let page: Page

  beforeAll(async () => {
    browser = await launchBrowser()
    page = await openPage(browser)
    await gotoHydrated(page, `${baseURL()}/id/projects`)
    await waitForPage(page)
  })
  afterAll(async () => {
    await browser?.close()
  })

  it('tanpa bidang terpilih, filter sub-bidang tidak tampil', async () => {
    await categoryGroup(page).waitFor()
    expect(await subGroup(page).count()).toBe(0)
  })

  it('memilih Web memunculkan sub-bidang yang terisi', async () => {
    await pill(page, categoryGroup(page), 'Web').click()
    await page.waitForURL(/[?&]category=web/)
    await subGroup(page).waitFor()
    const labels = (await subGroup(page).getByRole('button').allTextContents()).map(s => s.replace(/\s+/g, ' ').trim())
    expect(labels).toEqual(['Semua Web 3', 'Frontend 2', 'Fullstack 1'])
    expect(await articles(page).count()).toBe(3)
  })

  it('memilih sub-bidang menyaring daftar dan menyimpannya di URL', async () => {
    await pill(page, subGroup(page), 'Fullstack').click()
    await page.waitForURL(/[?&]sub=fullstack/)
    await expect.poll(() => articles(page).count()).toBe(1)
    expect(await articles(page).first().textContent()).toContain('Toko Hijau')
    expect(await pill(page, subGroup(page), 'Fullstack').getAttribute('aria-pressed')).toBe('true')
  })

  it('ganti bidang mengosongkan sub-bidang; bidang dengan satu sub-bidang tanpa tingkat kedua', async () => {
    await pill(page, categoryGroup(page), 'Aplikasi Mobile').click()
    await page.waitForURL(url => url.searchParams.get('category') === 'mobile' && !url.searchParams.has('sub'))
    await expect.poll(() => articles(page).count()).toBe(1)
    expect(await subGroup(page).count()).toBe(0)
  })

  it('kategori lama ?category=WEB tetap jalan (dipetakan ke Web)', async () => {
    await gotoHydrated(page, `${baseURL()}/id/projects?category=WEB`)
    await waitForPage(page)
    // Halaman statis dirender tanpa query; filter diterapkan setelah hidrasi.
    await expect.poll(() => pill(page, categoryGroup(page), 'Web').getAttribute('aria-pressed')).toBe('true')
    await expect.poll(() => articles(page).count()).toBe(3)
  })

  it('sub-bidang yang tidak dikenal diabaikan', async () => {
    await gotoHydrated(page, `${baseURL()}/id/projects?category=web&sub=tidak-ada`)
    await waitForPage(page)
    await expect.poll(() => pill(page, subGroup(page), 'Semua Web').getAttribute('aria-pressed')).toBe('true')
    await expect.poll(() => articles(page).count()).toBe(3)
  })

  it('pencarian mencocokkan nama sub-bidang', async () => {
    await gotoHydrated(page, `${baseURL()}/id/projects`)
    await waitForPage(page)
    await page.locator('#project-search').fill('machine learning')
    await expect.poll(() => articles(page).count(), { timeout: 8000 }).toBe(1)
    expect(await articles(page).first().textContent()).toContain('Prediksi Churn')
  })
})

describe('section khusus bidang di halaman detail', () => {
  let browser: Browser
  let page: Page

  const open = async (path: string) => {
    await gotoHydrated(page, `${baseURL()}${path}`)
    await waitForPage(page)
  }

  beforeAll(async () => {
    browser = await launchBrowser()
    page = await openPage(browser)
  })
  afterAll(async () => {
    await browser?.close()
  })

  it('Web: fitur, diagram arsitektur, dan tabel endpoint', async () => {
    await open('/id/projects/toko-hijau')
    expect(await section(page, 'Fitur utama').getByRole('listitem').count()).toBe(2)
    expect(await section(page, 'Arsitektur').locator('img[alt="Diagram arsitektur Toko Hijau"]').isVisible()).toBe(true)
    const table = section(page, 'Endpoint API utama').getByRole('table')
    expect(await table.getByRole('row').count()).toBe(3)
    expect(await table.textContent()).toMatch(/GET\s*\/api\/products/)
    expect(await section(page, 'Database').textContent()).toContain('PostgreSQL')
  })

  it('Mobile: platform dan screenshot dalam bingkai ponsel', async () => {
    await open('/id/projects/aplikasi-lapangan')
    expect(await section(page, 'Platform').textContent()).toMatch(/Android[\s\S]*iOS/)
    const shots = section(page, 'Tangkapan layar').locator('img')
    expect(await shots.count()).toBe(2)
    expect(await shots.first().getAttribute('alt')).toBe('Layar formulir survei')
  })

  it('Analisis Data: pertanyaan, dataset, dan kartu insight', async () => {
    await open('/id/projects/analisis-penjualan')
    expect(await section(page, 'Pertanyaan analisis').textContent()).toContain('Bulan apa penjualan tertinggi?')
    const dataset = section(page, 'Dataset')
    expect(await dataset.textContent()).toContain('12.000 baris')
    expect(await dataset.getByRole('link').getAttribute('href')).toBe('https://www.kaggle.com/datasets')
    expect(await section(page, 'Insight utama').getByRole('heading', { name: 'Puncak di bulan Desember' }).isVisible()).toBe(true)
  })

  it('Business Intelligence: embed lazy-load dengan tombol cadangan, dan KPI', async () => {
    await open('/id/projects/dasbor-penjualan')
    const embed = section(page, 'Dashboard interaktif')
    const iframe = embed.locator('iframe')
    expect(await iframe.getAttribute('loading')).toBe('lazy')
    expect(await iframe.getAttribute('src')).toBe('https://lookerstudio.google.com/embed/reporting/e2e-fixture')
    expect(await iframe.getAttribute('title')).toBe('Dashboard Dasbor Kinerja Penjualan')

    const fallback = embed.getByRole('link', { name: 'Buka di tab baru' })
    expect(await fallback.getAttribute('href')).toBe('https://lookerstudio.google.com/embed/reporting/e2e-fixture')
    expect(await fallback.getAttribute('target')).toBe('_blank')

    // Setelah digulir ke layar, iframe memuat dashboard (di test: halaman pengganti).
    await iframe.scrollIntoViewIfNeeded()
    const frame = page.frameLocator('iframe[loading="lazy"]')
    await frame.getByRole('heading', { name: 'Embedded dashboard' }).waitFor()

    expect(await section(page, 'KPI yang dipantau').textContent()).toContain('Pendapatan bulanan')
  })

  it('Data Science: kartu metrik, model terpilih, dan gambar hasil', async () => {
    await open('/id/projects/prediksi-churn')
    const metrics = section(page, 'Metrik evaluasi')
    // Nilai metrik sama di ID dan EN, dengan titik desimal.
    expect(await metrics.textContent()).toMatch(/F1-score[\s\S]*0\.87/)
    const models = section(page, 'Model yang dicoba')
    expect(await models.getByRole('listitem').filter({ hasText: 'Random Forest' }).textContent()).toContain('Terpilih')
    expect(await models.getByRole('listitem').filter({ hasText: 'Logistic Regression' }).textContent()).not.toContain('Terpilih')
    expect(await section(page, 'Hasil visual').locator('img').count()).toBe(1)

    await open('/en/projects/prediksi-churn')
    expect(await section(page, 'Evaluation metrics').textContent()).toContain('0.87')
  })

  it('UI/UX: tahapan desain bernomor dan hasil usability', async () => {
    await open('/id/projects/desain-klinik')
    const stages = section(page, 'Tahapan desain')
    const steps = stages.getByRole('heading', { level: 3 })
    expect(await steps.count()).toBe(2)
    expect((await steps.first().textContent())?.replace(/\s+/g, ' ')).toMatch(/Tahap 1.*Wireframe/)
    expect(await stages.locator('img').count()).toBe(2)
    expect(await section(page, 'Hasil usability testing').textContent()).toContain('82/100')
  })

  it('Lainnya: tanpa section khusus, sub-bidang teks bebas tampil', async () => {
    await open('/id/projects/sensor-kebun')
    expect(await page.locator('main').textContent()).toContain('IoT')
    for (const title of ['Masalah', 'Fitur utama', 'Metrik evaluasi', 'Dashboard interaktif']) {
      expect(await section(page, title).count(), title).toBe(0)
    }
  })
})
