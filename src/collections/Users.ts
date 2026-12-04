import type { CollectionConfig } from 'payload'
import { isAdmin, isEditorUp } from '../access'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Team member', plural: 'Team' },
  auth: { tokenExpiration: 60 * 60 * 24 * 7 },
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'email', 'role'], group: 'Team' },
  access: {
    create: isAdmin,
    delete: isAdmin,
    read: ({ req: { user } }: any) => (isEditorUp({ req: { user } }) ? true : user ? { id: { equals: user.id } } : false),
    update: ({ req: { user } }: any) => (user?.role === 'admin' ? true : user ? { id: { equals: user.id } } : false),
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'writer',
      options: [
        { label: 'Writer (drafts, submits for review)', value: 'writer' },
        { label: 'Editor (reviews and publishes)', value: 'editor' },
        { label: 'Admin (everything)', value: 'admin' },
      ],
      access: { update: ({ req: { user } }: any) => user?.role === 'admin', create: () => true },
      hooks: {
        // the very first account becomes Admin automatically
        beforeValidate: [
          async ({ value, req, operation }: any) => {
            if (operation !== 'create') return value
            const { totalDocs } = await req.payload.count({ collection: 'users' })
            return totalDocs === 0 ? 'admin' : value
          },
        ],
      },
    },
    { name: 'bio', type: 'textarea', admin: { description: 'Shown on the author box of articles' } },
    { name: 'avatar', type: 'upload', relationTo: 'media' },
  ],
}
