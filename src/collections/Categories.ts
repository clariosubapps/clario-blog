import type { CollectionConfig } from 'payload'
import { isEditorUp } from '../access'
import { slugify } from '../lib/utils'

export const Categories: CollectionConfig = {
  slug: 'categories',
  admin: { useAsTitle: 'name', group: 'Blog' },
  access: { read: () => true, create: isEditorUp, update: isEditorUp, delete: isEditorUp },
  fields: [
    { name: 'name', type: 'text', required: true, localized: true },
    {
      name: 'slug', type: 'text', index: true,
      hooks: { beforeValidate: [({ value, data }: any) => slugify(value || data?.name)] },
    },
  ],
}
