import { pushDevSchema } from '@payloadcms/drizzle'
import { getP } from '@/lib/payload'

// TEMPORARY: creates the database tables once. Delete this file after it succeeds.
export const dynamic = 'force-dynamic'
export const maxDuration = 60

export async function GET(req: Request) {
  if (new URL(req.url).searchParams.get('key') !== 'clario-setup-4829') return new Response('Forbidden', { status: 403 })
  try {
    const p: any = await getP()
    await pushDevSchema(p.db)
    return new Response('Done: database tables created. Now open /admin. Then delete the setup-db files from GitHub.')
  } catch (e: any) {
    return new Response('Failed: ' + (e?.message || e) + '\n' + (e?.cause?.message || ''), { status: 500 })
  }
}
