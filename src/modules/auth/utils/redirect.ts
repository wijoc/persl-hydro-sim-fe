/**
 * The `?redirect=` query as a path inside this app, or '/' when missing.
 * Only paths like "/projects" are accepted, so a link cannot send the user to another site.
 */
export const getSafeRedirect = (redirect: unknown): string => {
  if (typeof redirect !== 'string') return '/'
  if (!redirect.startsWith('/') || redirect.startsWith('//')) return '/'
  return redirect
}
