// @vitest-environment nuxt
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import FilterPills from '~/components/ui/FilterPills.vue'

const options = [
  { value: 'all', label: 'Semua', count: 5 },
  { value: 'WEB', label: 'Web', count: 3 },
  { value: 'DESIGN', label: 'Desain', count: 2 },
]

describe('FilterPills', () => {
  it('satu tombol per opsi, lengkap dengan jumlahnya', async () => {
    const wrapper = await mountSuspended(FilterPills, {
      props: { options, label: 'Saring', modelValue: 'all' },
    })
    const buttons = wrapper.findAll('button')
    expect(buttons).toHaveLength(3)
    expect(buttons[1]!.text()).toContain('Web')
    expect(buttons[1]!.text()).toContain('3')
    expect(wrapper.find('[role="group"]').attributes('aria-label')).toBe('Saring')
  })

  it('opsi aktif ditandai aria-pressed', async () => {
    const wrapper = await mountSuspended(FilterPills, {
      props: { options, label: 'Saring', modelValue: 'DESIGN' },
    })
    const pressed = wrapper.findAll('button').map(b => b.attributes('aria-pressed'))
    expect(pressed).toEqual(['false', 'false', 'true'])
  })

  it('memilih opsi meng-emit update:modelValue', async () => {
    const wrapper = await mountSuspended(FilterPills, {
      props: { options, label: 'Saring', modelValue: 'all' },
    })
    await wrapper.findAll('button')[1]!.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['WEB'])
  })
})
