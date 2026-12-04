// Runs during the Vercel build: creates or updates the database tables, then exits.
import { getPayload } from 'payload'
import config from '../src/payload.config'

const payload = await getPayload({ config })
const users = await payload.count({ collection: 'users' })
console.log(`Database ready. Team members so far: ${users.totalDocs}`)
process.exit(0)
