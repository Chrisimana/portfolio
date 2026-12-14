/**
 * Meta title & description halaman detail proyek. SEO di admin opsional: bila `seo`
 * tidak diisi (atau hanya sebagian), pakai judul dan deskripsi singkat proyek.
 */
export function projectMeta(project: {
  title: string
  shortDescription: string
  seo?: { title?: string, description?: string } | null
} | null | undefined): { title?: string, description?: string } {
  if (!project) return {}
  return {
    title: project.seo?.title?.trim() || project.title,
    description: project.seo?.description?.trim() || project.shortDescription,
  }
}
