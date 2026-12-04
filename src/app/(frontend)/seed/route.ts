import { headers } from 'next/headers'
import { getP } from '@/lib/payload'
import { POSTS } from '@/seed/articles'

const tx = (t: string) => ({ type: 'text', version: 1, text: t, format: 0, detail: 0, mode: 'normal', style: '' })
const para = (t: string) => ({ type: 'paragraph', version: 1, children: [tx(t)], direction: 'ltr', format: '', indent: 0, textFormat: 0 })
const head = (t: string) => ({ type: 'heading', tag: 'h2', version: 1, children: [tx(t)], direction: 'ltr', format: '', indent: 0 })
const lex = (body: string[]) => ({ root: { type: 'root', version: 1, direction: 'ltr', format: '', indent: 0, children: body.map((b) => (b.startsWith('## ') ? head(b.slice(3)) : para(b))) } })
const CATS: [string, string][] = [['Escrow Basics', 'Les bases du séquestre'], ['Fraud Prevention', 'Prévention de la fraude'], ['Product Updates', 'Nouveautés produit'], ['Business & Freelancing', 'Business et freelance'], ['Company News', 'Actualités']]
const CAT_OF = [0, 1, 1, 3, 1, 1, 1]
const FR = [
  { title: 'Comment fonctionne le séquestre : le guide simple', summary: "Le séquestre garde le paiement de l'acheteur en sécurité jusqu'à la livraison. Voici le processus en langage simple.", body: ["Le séquestre est une étape neutre dans une transaction. Au lieu de payer le vendeur directement, l'acheteur verse l'argent sur un compte protégé.", '## Les étapes', "L'acheteur et le vendeur s'accordent sur le prix et la livraison. L'acheteur finance le séquestre, le vendeur livre, puis l'acheteur confirme et les fonds sont libérés."] },
  { title: 'Protéger vos paiements en ligne contre la fraude', summary: 'Quelques habitudes simples suffisent à réduire fortement le risque de fraude lors de vos achats et ventes en ligne.', body: ["La plupart des arnaques reposent sur la pression et la confiance. Prenez le temps de vérifier avant de payer.", '## Les bons réflexes', "Méfiez-vous des prix trop bas, ne partagez jamais vos codes à usage unique et privilégiez les moyens de paiement qui offrent une protection."] },
]

export async function GET() {
  const p = await getP()
  const { user } = await p.auth({ headers: await headers() })
  if ((user as any)?.role !== 'admin') return new Response('Sign in to /admin as an Admin first, then open this page again.', { status: 403 })
  if ((await p.count({ collection: 'posts' })).totalDocs > 0) return new Response('Already has articles, so nothing was added.')
  const cats: any[] = []
  for (const [en, fr] of CATS) {
    const c: any = await p.create({ collection: 'categories', locale: 'en', data: { name: en } })
    await p.update({ collection: 'categories', id: c.id, locale: 'fr', data: { name: fr } })
    cats.push(c)
  }
  const ids: any[] = []
  let i = 0
  for (const a of POSTS) {
    const d: any = await p.create({ collection: 'posts', locale: 'en', draft: false, data: { title: a.title, slug: a.slug, summary: a.excerpt, content: lex(a.body), author: user!.id, category: cats[CAT_OF[i++] ?? 1].id, publishedAt: new Date(a.date).toISOString(), _status: 'published', workflowStatus: 'approved' } as any })
    ids.push(d.id)
  }
  for (let k = 0; k < FR.length; k++) {
    await p.update({ collection: 'posts', id: ids[k], locale: 'fr', draft: false, data: { title: FR[k].title, summary: FR[k].summary, content: lex(FR[k].body) } as any })
  }
  return new Response(`Done: ${POSTS.length} English and ${FR.length} French sample articles added. Open the blog to see them. You can delete them later in the studio.`)
}
