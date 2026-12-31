import { Hono, type Context } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import { COOKIE_NAME, requireAuth } from '../middleware/requireAuth.js'
import {
  SESSION_SECONDS,
  checkLogin,
  createSession,
  createUser,
  deleteSession,
} from '../services/auth.js'
import { loginSchema, registerSchema } from '../validation.js'

export const auth = new Hono()

async function startSession(c: Context, userId: number) {
  const token = await createSession(userId)
  setCookie(c, COOKIE_NAME, token, {
    httpOnly: true, // JavaScript in the browser cannot read it
    secure: process.env.NODE_ENV === 'production', // HTTPS only when deployed
    sameSite: 'Lax',
    path: '/',
    maxAge: SESSION_SECONDS,
  })
}

const readBody = (c: Context) => c.req.json().catch(() => null)

auth.post('/register', async (c) => {
  const result = registerSchema.safeParse(await readBody(c))
  if (!result.success) {
    return c.json({ error: result.error.issues[0].message }, 400)
  }

  const { name, email, password } = result.data
  const user = await createUser(name, email, password)
  if (!user) return c.json({ error: 'This email is already registered' }, 409)

  await startSession(c, user.id)
  return c.json({ user }, 201)
})

auth.post('/login', async (c) => {
  const result = loginSchema.safeParse(await readBody(c))
  if (!result.success) {
    return c.json({ error: result.error.issues[0].message }, 400)
  }

  const user = await checkLogin(result.data.email, result.data.password)
  if (!user) return c.json({ error: 'Email or password is incorrect' }, 401)

  await startSession(c, user.id)
  return c.json({ user })
})

auth.post('/logout', async (c) => {
  const token = getCookie(c, COOKIE_NAME)
  if (token) await deleteSession(token)
  deleteCookie(c, COOKIE_NAME, { path: '/' })
  return c.json({ status: 'ok' })
})

auth.get('/me', requireAuth, (c) => {
  return c.json({ user: c.get('user') })
})