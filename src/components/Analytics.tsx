'use client'
import Script from 'next/script'
import { useEffect, useState } from 'react'
import { T, type Lang } from '@/lib/i18n'

export default function Analytics({ id, lang }: { id?: string; lang: Lang }) {
  const [c, setC] = useState<string | null>(null)
  useEffect(() => setC(localStorage.getItem('clario-consent') || ''), [])
  if (!id || c === null) return null
  const t = T[lang]
  const set = (v: string) => { localStorage.setItem('clario-consent', v); setC(v) }
  return (
    <>
      {c === 'yes' && (<>
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
        <Script id="ga4" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${id}');`}</Script>
      </>)}
      {c === '' && (
        <div className="consent" role="dialog" aria-label="Cookies">
          <span>{t.cookie}</span>
          <button className="btn" onClick={() => set('yes')}>{t.yes}</button>
          <button className="btn ghost" onClick={() => set('no')}>{t.no}</button>
        </div>
      )}
    </>
  )
}
