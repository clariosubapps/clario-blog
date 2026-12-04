import { getP } from '@/lib/payload'

export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get('token')
  if (token) {
    const p = await getP()
    const r = await p.find({ collection: 'subscribers', where: { token: { equals: token } }, limit: 1, overrideAccess: true })
    if (r.docs[0]) await p.update({ collection: 'subscribers', id: r.docs[0].id, data: { active: false }, overrideAccess: true })
  }
  return new Response('<p style="font-family:sans-serif;padding:40px">You have been unsubscribed. / Vous avez été désabonné(e).</p>', { headers: { 'content-type': 'text/html' } })
}
