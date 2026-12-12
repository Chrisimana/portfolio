import { chromium, type Browser, type Page } from 'playwright-core'
import { DASHBOARD_EMBED_HOSTS } from '../../shared/constants'
import { BASE_URL } from './config'

/** Isi pengganti embed dashboard: test tidak pernah memuat situs pihak ketiga. */
export const EMBED_STUB = '<!doctype html><html lang="en"><head><title>Dashboard</title></head><body><main><h1>Embedded dashboard</h1></main></body></html>'
const EMBED_HOSTS = new RegExp(`^https://(?:${DASHBOARD_EMBED_HOSTS.map(h => h.replaceAll('.', '\\.')).join('|')})/`)

export async function launchBrowser(): Promise<Browser> {
  return chromium.launch({ channel: 'chrome', headless: true })
}

export function baseURL(): string {
  return BASE_URL
}

export async function openPage(
  browser: Browser,
  opts: { colorScheme?: 'light' | 'dark', viewport?: { width: number, height: number } } = {},
): Promise<Page> {
  const context = await browser.newContext({
    colorScheme: opts.colorScheme ?? 'light',
    viewport: opts.viewport ?? { width: 1280, height: 800 },
  })
  await context.route(EMBED_HOSTS, route => route.fulfill({ contentType: 'text/html', body: EMBED_STUB }))
  const page = await context.newPage()
  page.setDefaultTimeout(15_000)
  return page
}

export async function gotoHydrated(page: Page, url: string): Promise<void> {
  await page.goto(url, { waitUntil: 'domcontentloaded' })
  await page.locator('#main').first().waitFor({ state: 'attached', timeout: 15_000 })
}

/**
 * Jalankan aksi yang berpindah halaman (klik link), lalu tunggu sampai URL cocok
 * DAN halaman lama benar-benar dilepas. Transisi halaman membuat URL berganti
 * sekitar 300 ms sebelum isi halaman ikut berganti.
 */
export async function navigate(page: Page, action: () => Promise<unknown>, url: RegExp): Promise<string> {
  const old = url.test(page.url()) ? null : await page.locator('h1').first().elementHandle()
  await action()
  await page.waitForURL(url)
  if (old) await page.waitForFunction(el => !el.isConnected, old, { timeout: 15_000 })
  return waitForPage(page)
}

/**
 * Tunggu transisi halaman selesai: halaman lama sudah dilepas (tinggal satu
 * <h1>). Kembalikan teks <h1> halaman baru.
 */
export async function waitForPage(page: Page): Promise<string> {
  await page.waitForFunction(() => document.querySelectorAll('h1').length === 1, undefined, { timeout: 15_000 })
  return ((await page.locator('h1').textContent()) ?? '').trim()
}
