import type { GlobalConfig } from 'payload'
import { isAdmin } from '../access'

const hex = (v: any) => (!v || /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(v) ? true : 'Use a hex colour like #F98B12')
const fonts = ['Inter', 'Montserrat', 'Poppins', 'DM Sans', 'Manrope', 'Playfair Display', 'Lora', 'Merriweather'].map((f) => ({ label: f, value: f }))
const color = (name: string, label: string, def: string) => ({ name, label, type: 'text' as const, defaultValue: def, validate: hex, admin: { description: 'Hex colour, e.g. ' + def } })

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
  access: { read: () => true, update: isAdmin },
  admin: { group: 'Settings' },
  fields: [
    {
      type: 'tabs',
      tabs: [
        { label: 'Colours & fonts', fields: [
          color('primary', 'Main colour (buttons, start of gradient)', '#FA7D0B'),
          color('secondary', 'Second colour (end of gradient)', '#E8341F'),
          color('background', 'Page background', '#FFF6EE'),
          color('ink', 'Text colour', '#0A0A0A'),
          { name: 'headingFont', type: 'select', defaultValue: 'Montserrat', options: fonts },
          { name: 'bodyFont', type: 'select', defaultValue: 'Inter', options: fonts },
        ] },
        { label: 'Homepage', fields: [
          { name: 'heroTitle', type: 'text', localized: true, defaultValue: 'The CLARIO Blog' },
          { name: 'heroSubtitle', type: 'text', localized: true, defaultValue: 'Stay ahead with the latest insights, updates, and stories from CLARIO.' },
          { name: 'newsletterTitle', type: 'text', localized: true, defaultValue: 'Sign up to our newsletter' },
          { name: 'newsletterText', type: 'text', localized: true, defaultValue: 'Get new articles, product updates and safety tips in your inbox.' },
        ] },
        { label: 'Links & footer', fields: [
          { name: 'footerAbout', type: 'textarea', localized: true, defaultValue: 'CLARIO is building a more confident way for people to buy and sell online through payment protection and structured transaction processes.' },
          { name: 'homeUrl', type: 'text', defaultValue: 'https://go.clario.com.ng' },
          { name: 'businessUrl', type: 'text', defaultValue: 'https://businesssuite.clario.com.ng' },
          { name: 'contactEmail', type: 'text', defaultValue: 'support@clario.app' },
          { name: 'playStoreUrl', type: 'text' },
          { name: 'appStoreUrl', type: 'text' },
          { name: 'facebook', type: 'text' }, { name: 'instagram', type: 'text' }, { name: 'youtube', type: 'text' }, { name: 'x', type: 'text' }, { name: 'tiktok', type: 'text' },
        ] },
        { label: 'Analytics', fields: [
          { name: 'ga4Id', type: 'text', label: 'Google Analytics 4 ID', admin: { description: 'Looks like G-XXXXXXXXXX. Loads only after a visitor accepts cookies.' } },
        ] },
      ],
    },
  ],
}
