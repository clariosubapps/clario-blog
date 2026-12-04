import { getP } from '@/lib/payload'

export async function GET(req: Request) {
  const u = new URL(req.url)
  const q = (u.searchParams.get('q') || '').trim()
  const lang = u.searchParams.get('lang') === 'fr' ? 'fr' : 'en'
  if (q.length < 2) return Response.json({ docs: [] })
  const p = await getP()
  const r = await p.find({ collection: 'posts', locale: lang, fallbackLocale: false, limit: 6, depth: 0,
    where: { and: [{ _status: { equals: 'published' } }, { or: [{ title: { like: q } }, { summary: { like: q } }] }] } })
  return Response.json({ docs: r.docs.map((d: any) => ({ title: d.title, slug: d.slug, date: d.publishedAt })) })
}
