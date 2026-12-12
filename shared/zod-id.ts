import { z } from 'zod'

/**
 * Pesan error zod dalam Bahasa Indonesia untuk kasus yang tidak punya pesan
 * khusus di schema (field hilang, tipe salah, pilihan enum tidak dikenal, dll.).
 * Dipakai `scripts/validate.ts`: `schema.safeParse(data, { errorMap: idErrorMap })`.
 */
export const idErrorMap: z.ZodErrorMap = (issue, ctx) => {
  switch (issue.code) {
    case z.ZodIssueCode.invalid_type:
      if (issue.received === 'undefined' || issue.received === 'null') {
        return { message: 'wajib diisi' }
      }
      return { message: `tipe salah: seharusnya ${typeName(issue.expected)}, tertulis ${typeName(issue.received)}` }
    case z.ZodIssueCode.invalid_enum_value:
      return {
        message: `nilai "${String(issue.received)}" tidak dikenal. Pilihan yang valid: ${issue.options.join(', ')}`,
      }
    case z.ZodIssueCode.invalid_union:
      return { message: 'nilai tidak cocok dengan format yang diizinkan' }
    case z.ZodIssueCode.unrecognized_keys:
      return { message: `field tidak dikenal: ${issue.keys.join(', ')}` }
    case z.ZodIssueCode.too_small:
      if (issue.type === 'array') return { message: `minimal ${issue.minimum} item` }
      if (issue.type === 'string') return { message: issue.minimum === 1 ? 'wajib diisi' : `minimal ${issue.minimum} karakter` }
      return { message: `minimal ${issue.minimum}` }
    case z.ZodIssueCode.too_big:
      if (issue.type === 'array') return { message: `maksimal ${issue.maximum} item` }
      if (issue.type === 'string') return { message: `maksimal ${issue.maximum} karakter` }
      return { message: `maksimal ${issue.maximum}` }
    case z.ZodIssueCode.invalid_string:
      return { message: 'format teks tidak valid' }
    default:
      return { message: ctx.defaultError }
  }
}

function typeName(t: string): string {
  const names: Record<string, string> = {
    string: 'teks',
    number: 'angka',
    integer: 'bilangan bulat',
    boolean: 'true/false',
    array: 'daftar',
    object: 'objek',
    date: 'tanggal',
    null: 'kosong (null)',
    undefined: 'kosong',
  }
  return names[t] ?? t
}
