'use client'
import { useState } from 'react'

export default function NewsletterForm({ lang, placeholder, button, thanks, err }: any) {
  const [msg, setMsg] = useState('')
  return (
    <>
      <form onSubmit={async (e) => {
        e.preventDefault()
        const f = e.currentTarget
        const fd = new FormData(f)
        try {
          const r = await fetch('/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: fd.get('email'), company: fd.get('company'), lang }) })
          setMsg(r.ok ? thanks : err); if (r.ok) f.reset()
        } catch { setMsg(err) }
      }}>
        <input type="email" name="email" required placeholder={placeholder} aria-label={placeholder} />
        <input type="text" name="company" tabIndex={-1} autoComplete="off" style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true" />
        <button>{button}</button>
      </form>
      <div className="ok" role="status">{msg}</div>
    </>
  )
}
