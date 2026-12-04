import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor, FixedToolbarFeature } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { resendAdapter } from '@payloadcms/email-resend'
import sharp from 'sharp'
import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Categories } from './collections/Categories'
import { Posts } from './collections/Posts'
import { Subscribers } from './collections/Subscribers'
import { SiteSettings } from './globals/SiteSettings'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://blog.clario.com.ng'

export default buildConfig({
  admin: {
    user: 'users',
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' | CLARIO Studio', icons: [{ rel: 'icon', url: '/favicon.png' }] },
    components: { graphics: { Logo: '/components/Logo', Icon: '/components/Icon' } },
  },
  collections: [Posts, Categories, Media, Subscribers, Users],
  globals: [SiteSettings],
  localization: { locales: [{ label: 'English', code: 'en' }, { label: 'Français', code: 'fr' }], defaultLocale: 'en', fallback: false },
  editor: lexicalEditor({ features: ({ defaultFeatures }) => [...defaultFeatures, FixedToolbarFeature()] }),
  secret: process.env.PAYLOAD_SECRET || '',
  // push:true creates/updates database tables automatically (simple for a first launch).
  db: postgresAdapter({ pool: { connectionString: process.env.DATABASE_URL }, push: true }),
  email: process.env.RESEND_API_KEY
    ? resendAdapter({ defaultFromAddress: (process.env.RESEND_FROM || 'blog@clario.com.ng').replace(/.*<|>.*/g, ''), defaultFromName: 'CLARIO', apiKey: process.env.RESEND_API_KEY })
    : undefined,
  sharp,
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  plugins: [
    seoPlugin({
      uploadsCollection: 'media',
      generateTitle: ({ doc }: any) => `${doc?.title} | CLARIO Blog`,
      generateDescription: ({ doc }: any) => doc?.summary,
      generateURL: ({ doc }: any) => `${SITE}/${doc?.slug || ''}`,
    }),
    vercelBlobStorage({ enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN), collections: { media: true }, token: process.env.BLOB_READ_WRITE_TOKEN || '' }),
  ],
})
