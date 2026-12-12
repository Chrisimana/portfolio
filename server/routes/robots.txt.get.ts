export default defineEventHandler((event) => {
  setResponseHeader(event, 'content-type', 'text/plain; charset=utf-8')

  const siteUrl = (useRuntimeConfig().public.siteUrl || '').replace(/\/$/, '')
  // Panel admin tidak untuk diindeks (lihat juga X-Robots-Tag di public/_headers).
  const lines = ['User-agent: *', 'Allow: /', 'Disallow: /admin/']
  if (siteUrl) lines.push('', `Sitemap: ${siteUrl}/sitemap.xml`)

  return lines.join('\n') + '\n'
})
