import type { Browser, Page } from 'playwright-core'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { baseURL, gotoHydrated, launchBrowser, navigate, openPage } from './browser'
import { FIXTURE_BLOG } from './config'

const [internal, external] = FIXTURE_BLOG

describe('blog: artikel di situs vs artikel eksternal (Medium)', () => {
  let browser: Browser
  let page: Page

  beforeAll(async () => {
    browser = await launchBrowser()
    page = await openPage(browser)
  })
  afterAll(async () => {
    await browser?.close()
  })

  it('kartu eksternal membuka link di tab baru dengan badge platform', async () => {
    await gotoHydrated(page, `${baseURL()}/id/blog`)
    const card = page.getByRole('article').filter({ hasText: external.title.id })
    const link = card.getByRole('link')
    expect(await link.getAttribute('href')).toBe(external.externalUrl)
    expect(await link.getAttribute('target')).toBe('_blank')
    expect(await link.getAttribute('rel')).toBe('noopener noreferrer')
    expect(await link.textContent()).toContain('(membuka tab baru)')
    expect(await card.getByText('Medium', { exact: true }).count()).toBe(1)
  })

  it('kartu artikel di situs tetap membuka halaman detail', async () => {
    await gotoHydrated(page, `${baseURL()}/en/blog`)
    const card = page.getByRole('article').filter({ hasText: internal.title.en })
    expect(await card.getByText('Medium', { exact: true }).count()).toBe(0)
    const title = await navigate(page, () => card.getByRole('link').click(), /\/en\/blog\/catatan-nuxt$/)
    expect(title).toBe(internal.title.en)
  })

  it('halaman detail artikel eksternal tidak dibuat (404)', async () => {
    for (const locale of ['id', 'en']) {
      const res = await page.goto(`${baseURL()}/${locale}/blog/${external.slug}`)
      expect(res?.status()).toBe(404)
    }
  })
})
