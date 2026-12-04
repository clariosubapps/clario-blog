import '../styles.css'
import { notFound } from 'next/navigation'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Analytics from '@/components/Analytics'
import { getSettings } from '@/lib/data'
import { SITE } from '@/lib/utils'
import type { Lang } from '@/lib/i18n'

export const dynamic = 'force-dynamic'
export const metadata = { metadataBase: new URL(SITE), icons: { icon: '/favicon.png' }, alternates: { types: { 'application/rss+xml': '/rss.xml' } } }

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (lang !== 'en' && lang !== 'fr') notFound()
  const s = await getSettings(lang as Lang)
  const h = s.headingFont || 'Montserrat', b = s.bodyFont || 'Inter'
  const fam = (f: string) => `family=${f.replace(/ /g, '+')}:wght@400;600;700;800`
  const css = `:root{--c1:${s.primary || '#FA7D0B'};--c2:${s.secondary || '#E8341F'};--bg:${s.background || '#FFF6EE'};--ink:${s.ink || '#0A0A0A'};--font-h:'${h}';--font-b:'${b}'}`
  return (
    <html lang={lang}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?${fam(h)}&${fam(b)}&display=swap`} />
        <style dangerouslySetInnerHTML={{ __html: css }} />
      </head>
      <body>
        <Header lang={lang as Lang} s={s} />
        {children}
        <Footer lang={lang as Lang} s={s} />
        <Analytics id={s.ga4Id} lang={lang as Lang} />
      </body>
    </html>
  )
}
