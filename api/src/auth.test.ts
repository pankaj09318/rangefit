import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { eq } from 'drizzle-orm'
import { app } from './app.js'
import { db } from './db/index.js'
import { users } from './db/schema.js'

const email = `test-${Date.now()}@example.com`
const password = 'a-long-test-password'

const post = (path: string, body: unknown, cookie = '') =>
  app.request(`/api/auth/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify(body),
  })

const me = (cookie: string) => app.request('/api/auth/me', { headers: { Cookie: cookie } })

const sessionCookie = (response: Response) =>
  response.headers.get('set-cookie')?.split(';')[0] ?? ''

// Remove the test user and close the database connection
after(async () => {
  await db.delete(users).where(eq(users.email, email))
  await db.$client.end()
})

test('rejects a short password', async () => {
  const response = await post('register', { name: 'Test', email, password: '123', confirmAdult: true })
  assert.equal(response.status, 400)
})

test('rejects someone who does not confirm they are 18+', async () => {
  const response = await post('register', { name: 'Test', email, password })
  assert.equal(response.status, 400)
})

test('registers, stays logged in, then logs out', async () => {
  const response = await post('register', { name: 'Test', email, password, confirmAdult: true })
  assert.equal(response.status, 201)
  assert.match(response.headers.get('set-cookie') ?? '', /HttpOnly/)
  const { user } = (await response.json()) as { user: Record<string, unknown> }
  assert.equal(user.passwordHash, undefined)

  const cookie = sessionCookie(response)
  assert.equal((await me(cookie)).status, 200)

  await post('logout', {}, cookie)
  assert.equal((await me(cookie)).status, 401)
})

test('does not allow the same email twice', async () => {
  const response = await post('register', { name: 'Test', email, password, confirmAdult: true })
  assert.equal(response.status, 409)
})

test('rejects a wrong password and accepts the right one', async () => {
  assert.equal((await post('login', { email, password: 'wrong-password' })).status, 401)
  assert.equal((await post('login', { email, password })).status, 200)
})

test('blocks a visitor who is not logged in', async () => {
  assert.equal((await me('')).status, 401)
})