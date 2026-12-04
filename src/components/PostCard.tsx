import { lh, fmtDate, T, type Lang } from '@/lib/i18n'

export default function PostCard({ post, lang }: { post: any; lang: Lang }) {
  const t = T[lang]
  const img = post.heroImage?.url || '/social-preview.jpg'
  const href = lh(lang, '/' + post.slug)
  return (
    <div className="card">
      <a href={href} tabIndex={-1}><img src={img} alt={post.heroImage?.alt || post.title} loading="lazy" /></a>
      <div className="in">
        <h2><a href={href}>{post.title}</a></h2>
        <p>{post.summary}</p>
        <a className="btn" href={href}>{t.more}</a>
        {post.publishedAt && <span className="date">{t.posted} | {fmtDate(post.publishedAt, lang)}</span>}
      </div>
    </div>
  )
}
