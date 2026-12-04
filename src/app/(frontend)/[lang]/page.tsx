import type { Metadata } from 'next'
import PostCard from '@/components/PostCard'
import Search from '@/components/Search'
import { listPosts, getSettings } from '@/lib/data'
import { lh, T, type Lang } from '@/lib/i18n'
import { SITE } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: any): Promise<Metadata> {
  const { lang } = await params
  const s = await getSettings(lang)
  const title = (s.heroTitle || 'The CLARIO Blog') + (lang === 'fr' ? ' | Conseils pour des paiements en ligne sûrs' : ' | Insights on safe online payments')
  const description = s.heroSubtitle || 'Insights, updates and stories from CLARIO.'
  return {
    title, description,
    alternates: { canonical: SITE + lh(lang), languages: { en: SITE + '/', fr: SITE + '/fr', 'x-default': SITE + '/' } },
    openGraph: { title, description, type: 'website', images: ['/social-preview.jpg'], locale: lang === 'fr' ? 'fr_FR' : 'en_NG' },
    twitter: { card: 'summary_large_image' },
  }
}

export default async function Home({ params, searchParams }: any) {
  const lang = (await params).lang as Lang
  const t = T[lang]
  const page = Math.max(1, parseInt((await searchParams).page) || 1)
  const [{ docs, totalPages }, s] = await Promise.all([listPosts(lang, page), getSettings(lang)])
  const link = (n: number) => (n === 1 ? lh(lang) : `${lh(lang)}?page=${n}`)
  return (
    <main className="wrap">
      <section className="hero">
        <h1>{s.heroTitle || 'The CLARIO Blog'}</h1>
        <p>{s.heroSubtitle || 'Stay ahead with the latest insights, updates, and stories from CLARIO.'}</p>
        <Search lang={lang} placeholder={t.search} none={t.none} />
      </section>
      {docs.length ? docs.map((p: any) => <PostCard key={p.id} post={p} lang={lang} />) : <p style={{ textAlign: 'center' }}>{t.empty}</p>}
      {totalPages > 1 && (
        <div className="pager" role="navigation" aria-label="Pagination">
          {page > 1 ? <a href={link(page - 1)}>{t.prev}</a> : <span className="off">{t.prev}</span>}
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => n === page ? <span key={n} className="on" aria-current="page">{n}</span> : <a key={n} href={link(n)}>{n}</a>)}
          {page < totalPages ? <a href={link(page + 1)}>{t.next}</a> : <span className="off">{t.next}</span>}
        </div>
      )}
    </main>
  )
}
