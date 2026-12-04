import type { CollectionConfig } from 'payload'
import { isEditorUp, isLoggedIn } from '../access'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Image', plural: 'Media library' },
  admin: { group: 'Blog' },
  access: { read: () => true, create: isLoggedIn, update: isLoggedIn, delete: isEditorUp },
  upload: {
    mimeTypes: ['image/*'],
    imageSizes: [{ name: 'card', width: 900 }],
    adminThumbnail: 'card',
  },
  fields: [
    { name: 'alt', type: 'text', required: true, localized: true, label: 'Alt text (describe the image)' },
    { name: 'caption', type: 'text', localized: true },
  ],
}
