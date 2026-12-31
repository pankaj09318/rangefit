import { drizzle } from 'drizzle-orm/node-postgres'
import * as schema from './schema.js'

const url = process.env.DATABASE_URL
if (!url) {
  throw new Error('DATABASE_URL is missing. Add it to api/.env')
}

export const db = drizzle(url, { schema })