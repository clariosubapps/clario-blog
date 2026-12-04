import { getP } from './payload'
import type { Lang } from './i18n'

const pub = (extra: any[] = []) => ({ and: [{ _status: { equals: 'published' } }, { title: { exists: true } }, ...extra] })

export async function listPosts(lang: Lang, page = 1, limit = 5, extra: any[] = []) {
  const p = await getP()
  return p.find({ collection: 'posts', locale: lang as any, fallbackLocale: false, where: pub(extra), sort: '-publishedAt', limit, page, depth: 1 })
}
export async function getPost(lang: Lang, slug: string, draft = false) {
  const p = await getP()
  const r = await p.find({
    collection: 'posts', locale: lang as any, fallbackLocale: false, draft, limit: 1, depth: 2, overrideAccess: true,
    where: draft ? { slug: { equals: slug } } : pub([{ slug: { equals: slug } }]),
  })
  return r.docs[0] as any
}
export async function getTranslation(id: any, other: Lang) {
  try {
    const p = await getP()
    const d: any = await p.findByID({ collection: 'posts', id, locale: other as any, fallbackLocale: false, depth: 0 })
    return d?.title && d?.slug && d?._status === 'published' ? d : null
  } catch { return null }
}
export async function getSettings(lang: Lang): Promise<any> {
  try { const p = await getP(); return await p.findGlobal({ slug: 'site-settings', locale: lang as any }) } catch { return {} }
}
