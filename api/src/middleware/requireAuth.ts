import { getCookie } from 'hono/cookie'
import { createMiddleware } from 'hono/factory'
import { findUserBySession, type PublicUser } from '../services/auth.js'

export const COOKIE_NAME = 'rangefit_session'

// Put this in front of any route that needs a logged-in user
export const requireAuth = createMiddleware<{ Variables: { user: PublicUser } }>(
  async (c, next) => {
    const token = getCookie(c, COOKIE_NAME)
    const user = token ? await findUserBySession(token) : null
    if (!user) return c.json({ error: 'Please log in' }, 401)

    c.set('user', user)
    await next()
  },
)