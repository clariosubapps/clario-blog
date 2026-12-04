import type { CollectionConfig } from 'payload'
import { isEditorUp } from '../access'

export const Subscribers: CollectionConfig = {
  slug: 'subscribers',
  admin: { useAsTitle: 'email', defaultColumns: ['email', 'locale', 'active', 'createdAt'], group: 'Blog' },
  access: { read: isEditorUp, update: isEditorUp, delete: isEditorUp, create: () => false }, // sign-ups go through /subscribe
  fields: [
    { name: 'email', type: 'email', required: true, unique: true },
    { name: 'locale', type: 'select', defaultValue: 'en', options: ['en', 'fr'] },
    { name: 'active', type: 'checkbox', defaultValue: true },
    { name: 'token', type: 'text', admin: { hidden: true }, defaultValue: () => crypto.randomUUID() },
  ],
}
