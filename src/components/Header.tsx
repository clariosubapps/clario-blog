'use client'
import { useState } from 'react'
import { lh, T, type Lang } from '@/lib/i18n'

export default function Header({ lang, s }: { lang: Lang; s: any }) {
  const [open, setOpen] = useState(false)
  const [sub, setSub] = useState(false)
  const t = T[lang]
  const other: Lang = lang === 'en' ? 'fr' : 'en'
  return (
    <header>
      <div className="bar">
        <a className="brand" href={lh(lang)}><img src="/logo.png" alt="" width={46} height={46} />CLARIO</a>
        <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><i /><i /><i /></button>
        <nav className={open ? 'open' : ''}>
          <a href={s.homeUrl || 'https://go.clario.com.ng'}>{t.home}</a>
          <a href="#about" onClick={() => setOpen(false)}>{t.about}</a>
          <a href={s.businessUrl || 'https://businesssuite.clario.com.ng'}>{t.business}</a>
          <a href={`mailto:${s.contactEmail || 'support@clario.app'}`}>{t.contact}</a>
          <a href="#newsletter" onClick={() => setOpen(false)}>{t.newsletter}</a>
          <a href={other === 'fr' ? '/fr' : '/'} hrefLang={other} className="lang">{other.toUpperCase()}</a>
          <div className={'sub' + (sub ? ' open' : '')}>
            <button className="cta" aria-haspopup="true" onClick={() => setSub(!sub)}>{t.get}</button>
            <div className="menu"><div>
              <a href={s.playStoreUrl || '#'} target="_blank" rel="noopener">{t.play}</a>
              <a href={s.appStoreUrl || '#'} target="_blank" rel="noopener">{t.apple}</a>
            </div></div>
          </div>
        </nav>
      </div>
    </header>
  )
}
