import type { ProjectCategoryValue } from './constants.ts'

/**
 * Template isi markdown per bidang: heading yang sudah terisi saat membuat
 * proyek baru di admin. `public/admin/config.yml` (default field `body`)
 * harus sama dengan ini; dicek oleh scripts/lib/cms-config.ts.
 */
export const PROJECT_BODY_HEADINGS: Record<ProjectCategoryValue, { id: string[], en: string[] }> = {
  'web': {
    id: ['Ringkasan', 'Masalah', 'Peran Saya', 'Fitur Utama', 'Arsitektur', 'Tantangan & Solusi', 'Hasil'],
    en: ['Overview', 'Problem', 'My Role', 'Key Features', 'Architecture', 'Challenges & Solutions', 'Result'],
  },
  'mobile': {
    id: ['Ringkasan', 'Masalah', 'Fitur', 'Arsitektur', 'Tantangan', 'Hasil'],
    en: ['Overview', 'Problem', 'Features', 'Architecture', 'Challenges', 'Result'],
  },
  'data-analysis': {
    id: ['Latar Belakang', 'Pertanyaan', 'Dataset', 'Data Cleaning', 'EDA', 'Insight', 'Rekomendasi'],
    en: ['Background', 'Questions', 'Dataset', 'Data Cleaning', 'EDA', 'Insights', 'Recommendations'],
  },
  'business-intelligence': {
    id: ['Konteks Bisnis', 'KPI', 'Sumber Data & ETL', 'Data Model', 'Dashboard', 'Insight'],
    en: ['Business Context', 'KPIs', 'Data Sources & ETL', 'Data Model', 'Dashboard', 'Insights'],
  },
  'data-science': {
    id: ['Latar Belakang', 'Problem Statement', 'Dataset', 'Preprocessing', 'Modeling', 'Evaluasi', 'Kesimpulan & Pengembangan'],
    en: ['Background', 'Problem Statement', 'Dataset', 'Preprocessing', 'Modeling', 'Evaluation', 'Conclusion & Next Steps'],
  },
  'ui-ux': {
    id: ['Ringkasan', 'Problem', 'Riset', 'Persona', 'User Flow', 'Wireframe', 'Desain Akhir', 'Usability Testing', 'Iterasi'],
    en: ['Overview', 'Problem', 'Research', 'Personas', 'User Flow', 'Wireframes', 'Final Design', 'Usability Testing', 'Iterations'],
  },
  'other': {
    id: ['Ringkasan', 'Latar Belakang', 'Proses', 'Hasil'],
    en: ['Overview', 'Background', 'Process', 'Result'],
  },
}

/** Template markdown: heading `##` dipisah baris kosong. */
export function projectBodyTemplate(category: ProjectCategoryValue, locale: 'id' | 'en'): string {
  return `${PROJECT_BODY_HEADINGS[category][locale].map(h => `## ${h}\n`).join('\n')}`
}
