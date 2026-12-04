import type { CollectionConfig } from 'payload'
import { MetaDescriptionField, MetaImageField, MetaTitleField, OverviewField, PreviewField } from '@payloadcms/plugin-seo/fields'
import { isEditorUp, isLoggedIn } from '../access'
import { readingTime, slugify, SITE } from '../lib/utils'

const guard = ({ data, req, originalDoc }: any) => {
  const role = req.user?.role
  // Writers can never publish, and can only move a post between Draft and In review.
  if (role === 'writer') {
    if (data._status === 'published') data._status = 'draft'
    if (!['draft', 'in_review'].includes(data.workflowStatus)) data.workflowStatus = originalDoc?.workflowStatus === 'in_review' ? 'in_review' : 'draft'
  }
  if (data._status === 'published') {
    data.workflowStatus = 'approved'
    data.publishedAt = data.publishedAt || originalDoc?.publishedAt || new Date().toISOString()
  }
  if (data.content) data.readingTime = readingTime(data.content)
  return data
}

const notifySubscribers = async ({ doc, previousDoc, req, context }: any) => {
  if (context?.skipEmail || doc._status !== 'published' || previousDoc?._status === 'published') return doc
  if (!doc.emailSubscribers || doc.emailSentAt) return doc
  try {
    const locale = req.locale || 'en'
    const { docs } = await req.payload.find({ collection: 'subscribers', where: { and: [{ active: { equals: true } }, { locale: { equals: locale } }] }, limit: 90, overrideAccess: true })
    const base = locale === 'en' ? SITE : `${SITE}/fr`
    for (const s of docs) {
      await req.payload.sendEmail({
        to: s.email,
        subject: doc.title,
        html: `<h2>${doc.title}</h2><p>${doc.summary || ''}</p><p><a href="${base}/${doc.slug}">${locale === 'fr' ? "Lire l'article" : 'Read the article'}</a></p><p style="font-size:12px;color:#777"><a href="${SITE}/unsubscribe?token=${s.token}">Unsubscribe</a></p>`,
      })
    }
    await req.payload.update({ collection: 'posts', id: doc.id, data: { emailSentAt: new Date().toISOString() }, context: { skipEmail: true }, overrideAccess: true, draft: false })
  } catch (e) { req.payload.logger.error(`Subscriber email failed: ${e}`) }
  return doc
}

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Article', plural: 'Articles' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'workflowStatus', '_status', 'author', 'updatedAt'],
    group: 'Blog',
    preview: (doc: any, { locale }: any) =>
      `${SITE}/preview?path=${encodeURIComponent((locale === 'fr' ? '/fr/' : '/') + (doc?.slug || ''))}`,
  },
  versions: { drafts: { autosave: { interval: 2000 }, schedulePublish: true }, maxPerDoc: 30 },
  access: {
    read: ({ req: { user } }: any) => (user ? true : { _status: { equals: 'published' } }),
    create: isLoggedIn,
    update: ({ req: { user } }: any) => (user?.role === 'writer' ? { author: { equals: user.id } } : Boolean(user)),
    delete: isEditorUp,
    readVersions: isLoggedIn,
  },
  hooks: { beforeChange: [guard], afterChange: [notifySubscribers] },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Write',
          fields: [
            { name: 'summary', type: 'textarea', localized: true, required: true, admin: { description: 'One or two sentences shown on the blog list and in Google by default.' } },
            { name: 'heroImage', type: 'upload', relationTo: 'media', label: 'Featured image (alt text is set in the Media library)' },
            { name: 'content', type: 'richText', localized: true, required: true },
          ],
        },
        {
          name: 'meta',
          label: 'SEO',
          localized: true,
          fields: [
            OverviewField({ titlePath: 'meta.title', descriptionPath: 'meta.description', imagePath: 'meta.image' }),
            MetaTitleField({ hasGenerateFn: true }),
            MetaImageField({ relationTo: 'media' }),
            MetaDescriptionField({}),
            PreviewField({ hasGenerateFn: true, titlePath: 'meta.title', descriptionPath: 'meta.description' }),
            { name: 'focusKeyword', type: 'text' },
            { name: 'canonicalUrl', type: 'text', admin: { description: 'Leave empty to use the normal address.' } },
            { name: 'noIndex', type: 'checkbox', label: 'Hide this article from search engines' },
          ],
        },
        {
          label: 'Extras',
          fields: [
            { name: 'ctaBanner', type: 'select', defaultValue: 'app', label: 'Banner at the end of the article', options: [{ label: 'Get the CLARIO app', value: 'app' }, { label: 'Business suite', value: 'business' }, { label: 'Newsletter', value: 'newsletter' }, { label: 'None', value: 'none' }] },
            { name: 'financialDisclaimer', type: 'checkbox', label: 'Show financial disclaimer' },
            { name: 'relatedPosts', type: 'relationship', relationTo: 'posts', hasMany: true, admin: { description: 'Leave empty to show posts from the same category automatically.' } },
            { name: 'emailSubscribers', type: 'checkbox', label: 'Email subscribers when published (free Resend plan: max 100 emails/day)' },
            { name: 'reviewNote', type: 'textarea', label: 'Note to the editor' },
          ],
        },
      ],
    },
    // ----- sidebar
    { name: 'slug', type: 'text', localized: true, index: true, admin: { position: 'sidebar', description: 'Web address. Created from the title if left empty.' }, hooks: { beforeValidate: [({ value, data }: any) => slugify(value || data?.title)] } },
    { name: 'workflowStatus', type: 'select', defaultValue: 'draft', label: 'Review stage', admin: { position: 'sidebar' }, options: [{ label: 'Draft', value: 'draft' }, { label: 'In review', value: 'in_review' }, { label: 'Approved', value: 'approved' }] },
    { name: 'author', type: 'relationship', relationTo: 'users', required: true, defaultValue: ({ user }: any) => user?.id, admin: { position: 'sidebar' } },
    { name: 'category', type: 'relationship', relationTo: 'categories', admin: { position: 'sidebar' } },
    { name: 'tags', type: 'text', hasMany: true, admin: { position: 'sidebar' } },
    { name: 'publishedAt', type: 'date', admin: { position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } } },
    { name: 'readingTime', type: 'number', admin: { position: 'sidebar', readOnly: true, description: 'Minutes, calculated automatically' } },
    { name: 'emailSentAt', type: 'date', admin: { position: 'sidebar', readOnly: true, hidden: true } },
  ],
}
