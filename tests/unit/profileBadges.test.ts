import { describe, expect, it } from 'vitest'
import { profileSchema } from '~~/shared/content-schema'
import { homeBadges } from '~/utils/profile'

const base = { roles: ['Data Scientist'], headline: 'Halo', shortBio: 'Bio singkat.' }

describe('badge Beranda (Bidang vs Peran)', () => {
  it('memakai Bidang bila terisi', () => {
    expect(homeBadges({ roles: ['Data Scientist'], focusAreas: ['Data Science', 'Desain UI/UX'] }))
      .toEqual(['Data Science', 'Desain UI/UX'])
  })

  it('jatuh kembali ke Peran bila Bidang kosong atau tidak ada', () => {
    expect(homeBadges({ roles: ['Data Scientist'], focusAreas: [] })).toEqual(['Data Scientist'])
    expect(homeBadges({ roles: ['Data Scientist'] })).toEqual(['Data Scientist'])
    expect(homeBadges(undefined)).toEqual([])
  })
})

describe('profileSchema.focusAreas', () => {
  it('opsional: kosong / tidak ada menjadi daftar kosong', () => {
    expect(profileSchema.parse(base).focusAreas).toEqual([])
    expect(profileSchema.parse({ ...base, focusAreas: null }).focusAreas).toEqual([])
  })

  it('maksimal 8 item, masing-masing maksimal 60 karakter', () => {
    expect(profileSchema.safeParse({ ...base, focusAreas: Array.from({ length: 8 }, (_, i) => `B${i}`) }).success).toBe(true)
    expect(profileSchema.safeParse({ ...base, focusAreas: Array.from({ length: 9 }, (_, i) => `B${i}`) }).success).toBe(false)
    expect(profileSchema.safeParse({ ...base, focusAreas: ['x'.repeat(61)] }).success).toBe(false)
  })
})
