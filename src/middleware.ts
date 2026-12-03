import { NextResponse, type NextRequest } from 'next/server'

// English lives at "/", French at "/fr". Internally both map to /[lang].
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl
  const url = req.nextUrl.clone()
  if (pathname === '/en' || pathname.startsWith('/en/')) { url.pathname = pathname.slice(3) || '/'; return NextResponse.redirect(url, 308) }
  if (pathname === '/fr' || pathname.startsWith('/fr/')) return NextResponse.next()
  url.pathname = '/en' + (pathname === '/' ? '' : pathname)
  return NextResponse.rewrite(url)
}
export const config = {
  matcher: ['/((?!(?:admin|api|_next|subscribe|search|unsubscribe|preview|seed|setup-db|sitemap\\.xml|robots\\.txt|rss\\.xml|favicon\\.png|logo\\.png|social-preview\\.jpg)(?:/|$)).*)'],
}
