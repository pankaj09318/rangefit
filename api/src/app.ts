import { sql } from 'drizzle-orm'
import { Hono } from 'hono'
import { db } from './db/index.js'
import { auth } from './routes/auth.js'

export const app = new Hono()

app.get('/api/health', (c) => {
  return c.json({ status: 'ok', app: 'RangeFit API' })
})

app.get('/api/health/db', async (c) => {
  await db.execute(sql`select 1`)
  return c.json({ status: 'ok', database: 'connected' })
})

app.route('/api/auth', auth)

// Log the details on the server, send a safe message to the browser
app.onError((error, c) => {
  console.error(error.message)
  return c.json({ error: 'Something went wrong' }, 500)
})