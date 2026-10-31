/** Formate string date from :
 * "2026-10-30T14:05:00Z" to "30 Oct 2026, 14:05" (local time)
 * return "—" : when missing or invalid */
export const formatDateTime = (value?: string | null): string => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
