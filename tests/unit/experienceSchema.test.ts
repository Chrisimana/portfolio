import { describe, expect, it } from 'vitest'
import { EXPERIENCE_GROUPS, experienceSchema, PROGRAM_EXPERIENCE_TYPES } from '~~/shared/content-schema'

const base = {
  position: 'Peserta', organization: 'Dicoding', start: '2025-02-01', end: '2025-07-01', published: true,
}
const parse = (group: string, type: string) => experienceSchema.safeParse({ ...base, group, type })

describe('kelompok "Program & Pengabdian" di Pengalaman', () => {
  it('kelompok ketiga ada, setelah Kerja dan Organisasi', () => {
    expect(EXPERIENCE_GROUPS).toEqual(['work', 'organization', 'program'])
    expect(PROGRAM_EXPERIENCE_TYPES).toEqual(['bootcamp', 'community_service'])
  })

  it('bootcamp dan pengabdian masyarakat diterima di kelompok program', () => {
    expect(parse('program', 'bootcamp').success).toBe(true)
    expect(parse('program', 'community_service').success).toBe(true)
  })

  it('kelompok program menolak tipe lain', () => {
    const result = parse('program', 'internship')
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]).toMatchObject({ path: ['type'] })
    expect(result.error?.issues[0]?.message).toContain('hanya menerima tipe bootcamp / community_service')
  })

  it('tipe program ditolak di kelompok lain', () => {
    for (const group of ['work', 'organization']) {
      for (const type of PROGRAM_EXPERIENCE_TYPES) {
        const result = parse(group, type)
        expect(result.success).toBe(false)
        expect(result.error?.issues[0]?.message).toContain('hanya untuk kelompok "Program & Pengabdian"')
      }
    }
  })

  it('kombinasi lama tetap valid', () => {
    expect(parse('work', 'internship').success).toBe(true)
    expect(parse('organization', 'committee').success).toBe(true)
  })
})
