import { draftMode, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getP } from '@/lib/payload'

// Lets signed-in team members see unpublished drafts on the real blog design.
export async function GET(req: Request) {
  const path = new URL(req.url).searchParams.get('path') || '/'
  const p = await getP()
  const { user } = await p.auth({ headers: await headers() })
  if (!user || !path.startsWith('/')) return new Response('Please sign in to the studio first.', { status: 401 })
  ;(await draftMode()).enable()
  redirect(path)
}
