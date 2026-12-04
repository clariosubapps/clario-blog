import { getP } from '@/lib/payload'
import { SITE } from '@/lib/utils'

export async function POST(req: Request) {
  const b: any = await req.json().catch(() => ({}))
  const email = String(b.email || '').trim().toLowerCase()
  if (b.company) return Response.json({ ok: true }) // honeypot: bots fill this in
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return Response.json({ ok: false }, { status: 400 })
  const p = await getP()
  const locale = b.lang === 'fr' ? 'fr' : 'en'
  const ex = await p.find({ collection: 'subscribers', where: { email: { equals: email } }, limit: 1, overrideAccess: true })
  if (ex.docs[0]) { if (!(ex.docs[0] as any).active) await p.update({ collection: 'subscribers', id: ex.docs[0].id, data: { active: true }, overrideAccess: true }); return Response.json({ ok: true }) }
  const s: any = await p.create({ collection: 'subscribers', data: { email, locale, active: true }, overrideAccess: true })
  if (process.env.RESEND_API_KEY) {
    try {
      await p.sendEmail({ to: email, subject: locale === 'fr' ? 'Bienvenue sur le blog CLARIO' : 'Welcome to the CLARIO blog',
        html: `<p>${locale === 'fr' ? 'Merci de vous être abonné(e) au blog CLARIO.' : 'Thanks for subscribing to the CLARIO blog.'}</p><p style="font-size:12px;color:#777"><a href="${SITE}/unsubscribe?token=${s.token}">Unsubscribe</a></p>` })
    } catch {}
  }
  return Response.json({ ok: true })
}
