interface BadgeSource {
  roles?: readonly string[] | null
  focusAreas?: readonly string[] | null
}

/**
 * Badge di bawah bio Beranda: "Bidang" (focusAreas). Bila kosong, jatuh kembali ke
 * "Peran" (roles) agar bagian itu tidak pernah kosong.
 */
export function homeBadges(profile: BadgeSource | null | undefined): string[] {
  const areas = profile?.focusAreas?.filter(Boolean) ?? []
  return [...(areas.length ? areas : profile?.roles ?? [])]
}
