import { serve } from '@hono/node-server'
import { sql } from 'drizzle-orm'
import { Hono } from 'hono'
import { db } from './db/index.js'

const app = new Hono()

app.get('/api/health', (c) => {
  return c.json({ status: 'ok', app: 'RangeFit API' })
})

app.get('/api/health/db', async (c) => {
  try {
    await db.execute(sql`select 1`)
    return c.json({ status: 'ok', database: 'connected' })
  } catch (error) {
    console.error(error)
    return c.json({ status: 'error', database: 'not connected' }, 500)
  }
})

serve({ fetch: app.fetch, port: 3000 }, (info) => {
  console.log(`API running on http://localhost:${info.port}`)
})