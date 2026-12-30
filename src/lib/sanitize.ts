export function sanitizeName(raw: string): string | null {
  const trimmed = raw.trim().replace(/\s+/g, ' ')
  if (!trimmed || trimmed.length > 30) return null
  if (!/^[\p{L}][\p{L}\s.'-]*$/u.test(trimmed)) return null
  return trimmed
}
