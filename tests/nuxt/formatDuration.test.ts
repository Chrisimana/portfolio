// @vitest-environment nuxt
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'

/** Render teks durasi lewat komponen kecil agar useI18n berjalan dalam setup. */
async function durations(locale: 'id' | 'en', ranges: Array<[string, string?]>): Promise<string[]> {
  const Wrapper = defineComponent({
    async setup() {
      // useI18n (di dalam useFormatDuration) harus dipanggil sebelum await pertama.
      const format = useFormatDuration()
      await useNuxtApp().$i18n.setLocale(locale)
      return () => h('ul', ranges.map(([start, end]) => h('li', format(start, end))))
    },
  })
  const wrapper = await mountSuspended(Wrapper)
  return wrapper.findAll('li').map(li => li.text())
}

const RANGES: Array<[string, string?]> = [
  ['2025-01-01', '2025-01-31'],
  ['2025-01-01', '2025-11-30'],
  ['2024-01-01', '2024-12-31'],
  ['2024-03-01', '2025-04-30'],
  ['2023-01-01', '2024-12-31'],
]

describe('useFormatDuration', () => {
  it('Bahasa Indonesia', async () => {
    expect(await durations('id', RANGES)).toEqual(['1 bulan', '11 bulan', '1 tahun', '1 tahun 2 bulan', '2 tahun'])
  })

  it('English, dengan bentuk jamak', async () => {
    expect(await durations('en', RANGES)).toEqual(['1 month', '11 months', '1 year', '1 year 2 months', '2 years'])
  })
})
