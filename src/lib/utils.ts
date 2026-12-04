export const slugify = (s = '') =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80)

/** Plain text of a Lexical JSON tree */
export const lexicalText = (node: any): string =>
  !node ? '' : node.text ? node.text + ' ' : (node.children || []).map(lexicalText).join(' ') + (node.root ? lexicalText(node.root) : '')
export const readingTime = (content: any) => Math.max(1, Math.round((lexicalText(content).match(/\S+/g) || []).length / 200))
export const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://blog.clario.com.ng'
