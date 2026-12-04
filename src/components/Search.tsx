'use client'
import { useEffect, useRef, useState } from 'react'
import { lh, fmtDate, type Lang } from '@/lib/i18n'

export default function Search({ lang, placeholder, none }: { lang: Lang; placeholder: string; none: string }) {
  const [q, setQ] = useState('')
  const [res, setRes] = useState<any[] | null>(null)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (q.trim().length < 2) { setRes(null); return }
    const id = setTimeout(async () => {
      try { const r = await fetch(`/search?q=${encodeURIComponent(q.trim())}&lang=${lang}`); setRes((await r.json()).docs) } catch { setRes([]) }
    }, 200)
    return () => clearTimeout(id)
  }, [q, lang])
  useEffect(() => {
    const f = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setRes(null) }
    document.addEventListener('click', f); return () => document.removeEventListener('click', f)
  }, [])
  return (
    <div className="search" ref={box}>
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && setRes(null)} placeholder={placeholder} aria-label={placeholder} autoComplete="off" />
      {res && (
        <div className="results">
          {res.length ? res.map((d) => <a key={d.slug} href={lh(lang, '/' + d.slug)}>{d.title}<small>{d.date ? fmtDate(d.date, lang) : ''}</small></a>) : <p>{none}</p>}
        </div>
      )}
    </div>
  )
}
