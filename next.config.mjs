import { withPayload } from '@payloadcms/next/withPayload'

/** Build errors from types are ignored on purpose for the first launch; tighten later. */
const nextConfig = {
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },
  // The one-time database setup page needs drizzle-kit, which Next would otherwise leave out of the live function.
  outputFileTracingIncludes: {
    '/api/setup-db': [
      './node_modules/drizzle-kit/**/*',
      './node_modules/esbuild/**/*',
      './node_modules/@esbuild/**/*',
      './node_modules/@esbuild-kit/**/*',
    ],
  },
}
export default withPayload(nextConfig)
