import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { draftMode } from 'next/headers'
import { RichText } from '@payloadcms/richtext-lexical/react'
import PostCard from '@/components/PostCard'
import { getPost, getTranslation, listPosts } from '@/lib/data'
import { lh, fmtDate, T, type Lang } from '@/lib/i18n'
import { SITE } from '@/lib/utils'

export const dynamic = 'force-dynamic'
const url = (lang: Lang, slug: string) => SITE + lh(lang, '/' + slug).replace(/\/$/, '')

export async function generateMetadata({ params }: any): Promise<Metadata> {
  const { lang, slug } = await params
  const post = await getPost(lang, slug, (await draftMode()).isEnabled)
  if (!post) return {}
  const m = post.meta || {}
  const other: Lang = lang === 'en' ? 'fr' : 'en'
  const alt = await getTranslation(post.id, other)
  const title = m.title || `${post.title} | CLARIO Blog`
  const description = m.description || post.summary
  const img = m.image?.url || post.heroImage?.url || '/social-preview.jpg'
  return {
    title, description,
    alternates: { canonical: post.meta?.canonicalUrl || url(lang, post.slug), languages: alt ? { [lang]: url(lang, post.slug), [other]: url(other, alt.slug) } : undefined },
    robots: m.noIndex ? { index: false, follow: false } : undefined,
    openGraph: { title, description, type: 'article', publishedTime: post.publishedAt, images: [img], locale: lang === 'fr' ? 'fr_FR' : 'en_NG' },
    twitter: { card: 'summary_large_image', title, description, images: [img] },
  }
}

export default async function PostPage({ params }: any) {
  const { lang, slug } = (await params) as { lang: Lang; slug: string }
  const t = T[lang]
  const draft = (await draftMode()).isEnabled
  const post = await getPost(lang, slug, draft)
  if (!post) notFound()
  const other: Lang = lang === 'en' ? 'fr' : 'en'
  const alt = await getTranslation(post.id, other)
  const img = post.heroImage?.url || '/social-preview.jpg'
  const manual = (post.relatedPosts || []).filter((r: any) => r && typeof r === 'object' && r.title && r._status === 'published')
  let related = manual
  if (!related.length) {
    const catId = typeof post.category === 'object' ? post.category?.id : post.category
    related = (await listPosts(lang, 1, 4, [{ id: { not_equals: post.id } }, ...(catId ? [{ category: { equals: catId } }] : [])])).docs.slice(0, 3)
  }
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Article', headline: post.title, description: post.summary, image: [SITE + img.replace(SITE, '')], datePublished: post.publishedAt, dateModified: post.updatedAt, inLanguage: lang, mainEntityOfPage: url(lang, post.slug),
      author: { '@type': 'Person', name: post.author?.name || 'CLARIO' }, publisher: { '@type': 'Organization', name: 'CLARIO', logo: { '@type': 'ImageObject', url: SITE + '/logo.png' } } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Blog', item: SITE + lh(lang) }, { '@type': 'ListItem', position: 2, name: post.title, item: url(lang, post.slug) }] },
  ]
  const cta = { app: t.appCta, business: t.bizCta, newsletter: t.nlCta }[post.ctaBanner as 'app'] 
  return (
    <main className="wrap">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <article>
        {post.publishedAt && <time dateTime={post.publishedAt}>{t.posted} | {fmtDate(post.publishedAt, lang)}{post.readingTime ? ` · ${post.readingTime} ${t.min}` : ''}</time>}
        <h1>{post.title}</h1>
        <p className="lead">{post.summary}</p>
        <img src={img} alt={post.heroImage?.alt || post.title} />
        <div className="rich"><RichText data={post.content} /></div>
        {post.tags?.length > 0 && <p className="tags">{post.tags.map((x: string) => <span key={x}>#{x}</span>)}</p>}
        {post.financialDisclaimer && <p className="note">{t.disc}</p>}
        {cta && post.ctaBanner !== 'none' && <a className="banner" href={post.ctaBanner === 'newsletter' ? '#newsletter' : '/'}>{cta}</a>}
        {post.author?.name && <p className="byline"><b>{t.by} {post.author.name}</b>{post.author.bio ? ` · ${post.author.bio}` : ''}</p>}
        {alt && <p><a className="lang-link" href={lh(other, '/' + alt.slug)} hrefLang={other}>{t.otherLang}</a></p>}
      </article>
      {related.length > 0 && <><h2 className="rel">{t.related}</h2>{related.map((r: any) => <PostCard key={r.id} post={r} lang={lang} />)}</>}
      <div className="all"><a className="btn pill" href={lh(lang)}>{t.all}</a></div>
    </main>
  )
}
