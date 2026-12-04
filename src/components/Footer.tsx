import NewsletterForm from './NewsletterForm'
import { lh, T, type Lang } from '@/lib/i18n'

export default function Footer({ lang, s }: { lang: Lang; s: any }) {
  const t = T[lang]
  const soc = [['Facebook', 'f', s.facebook], ['Instagram', 'ig', s.instagram], ['YouTube', 'yt', s.youtube], ['X', 'X', s.x], ['TikTok', 'tt', s.tiktok]]
  return (
    <footer>
      <div className="news" id="newsletter">
        <h3>{s.newsletterTitle || 'Sign up to our newsletter'}</h3>
        <p>{s.newsletterText || t.nlCta}</p>
        <NewsletterForm lang={lang} placeholder={t.email} button={t.sub} thanks={t.thanks} err={t.err} />
      </div>
      <div className="fgrid">
        <div>
          <a className="brand" href={lh(lang)}><img src="/logo.png" alt="" width={76} height={76} />CLARIO</a>
          <p id="about">{s.footerAbout || 'CLARIO is building a more confident way for people to buy and sell online through payment protection and structured transaction processes.'}</p>
          <div className="soc">{soc.map((x) => <a key={x[0]} href={x[2] || '#'} aria-label={x[0]} target="_blank" rel="noopener">{x[1]}</a>)}</div>
        </div>
        <div><h4>{t.menus}</h4><ul>
          <li><a href={s.homeUrl || 'https://go.clario.com.ng'}>{t.home}</a></li>
          <li><a href="#about">{t.about}</a></li>
          <li><a href={`mailto:${s.contactEmail || 'support@clario.app'}`}>{t.contactUs}</a></li>
        </ul></div>
        <div><h4>{t.connect}</h4><ul>{soc.map((x) => <li key={x[0]}><a href={x[2] || '#'} target="_blank" rel="noopener">{x[0]}</a></li>)}</ul></div>
      </div>
      <div className="copy">{t.rights}</div>
    </footer>
  )
}
