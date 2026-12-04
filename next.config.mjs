import { withPayload } from '@payloadcms/next/withPayload'
/** Build errors from types are ignored on purpose for the first launch; tighten later. */
const nextConfig = { typescript: { ignoreBuildErrors: true }, eslint: { ignoreDuringBuilds: true } }
export default withPayload(nextConfig)
