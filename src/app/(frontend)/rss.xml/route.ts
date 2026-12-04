import { listPosts } from '@/lib/data'
import { SITE } from '@/lib/utils'

export const dynamic = 'force-dynamic'
const x = (s = '') => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c] as string))
export async function GET() {
  const { docs } = await listPosts('en', 1, 20)
  const items = docs.map((p: any) => `<item><title>${x(p.title)}</title><link>${SITE}/${p.slug}</link><guid>${SITE}/${p.slug}</guid><pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate><description>${x(p.summary)}</description></item>`).join('')
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>The CLARIO Blog</title><link>${SITE}</link><description>Insights, updates and stories from CLARIO.</description>${items}</channel></rss>`, { headers: { 'content-type': 'application/xml' } })
}
