import { describe, expect, it } from 'vitest'
import { blogSchema } from '~~/shared/content-schema'

const base = { title: 'Judul', date: '2025-01-01', summary: 'Ringkasan.', published: true }

describe('blogSchema: artikel eksternal', () => {
  it('tanpa Link eksternal: artikel biasa, platform default Medium', () => {
    const post = blogSchema.parse(base)
    expect(post.externalUrl).toBeUndefined()
    expect(post.platform).toBe('medium')
  })

  it('Link eksternal kosong ("" atau null) dianggap tidak diisi', () => {
    expect(blogSchema.parse({ ...base, externalUrl: '' }).externalUrl).toBeUndefined()
    expect(blogSchema.parse({ ...base, externalUrl: null }).externalUrl).toBeUndefined()
  })

  it('hanya menerima URL https', () => {
    expect(blogSchema.parse({ ...base, externalUrl: 'https://dev.to/x/y', platform: 'devto' }))
      .toMatchObject({ externalUrl: 'https://dev.to/x/y', platform: 'devto' })
    expect(blogSchema.safeParse({ ...base, externalUrl: 'http://medium.com/x' }).success).toBe(false)
    expect(blogSchema.safeParse({ ...base, externalUrl: 'javascript:alert(1)' }).success).toBe(false)
  })

  it('platform di luar daftar ditolak', () => {
    expect(blogSchema.safeParse({ ...base, platform: 'substack' }).success).toBe(false)
  })
})
