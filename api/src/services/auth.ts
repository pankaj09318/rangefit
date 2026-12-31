import { createHash, randomBytes } from 'node:crypto'
import bcrypt from 'bcryptjs'
import { and, eq, gt } from 'drizzle-orm'
import { db } from '../db/index.js'
import { sessions, users } from '../db/schema.js'

export const SESSION_SECONDS = 60 * 60 * 24 * 7 // 7 days

// Only these fields are ever sent to the browser
export type PublicUser = {
  id: number
  name: string
  email: string
  role: 'user' | 'admin'
}

const publicColumns = {
  id: users.id,
  name: users.name,
  email: users.email,
  role: users.role,
}

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

// Returns null if the email is already used
export async function createUser(name: string, email: string, password: string) {
  const passwordHash = await bcrypt.hash(password, 12)
  const rows = await db
    .insert(users)
    .values({ name, email, passwordHash })
    .onConflictDoNothing({ target: users.email })
    .returning(publicColumns)
  return rows[0] ?? null
}

// Returns null if the email or password is wrong
export async function checkLogin(email: string, password: string): Promise<PublicUser | null> {
  const [user] = await db.select().from(users).where(eq(users.email, email))
  if (!user) return null

  const matches = await bcrypt.compare(password, user.passwordHash)
  if (!matches) return null

  return { id: user.id, name: user.name, email: user.email, role: user.role }
}

export async function createSession(userId: number) {
  const token = randomBytes(32).toString('hex')
  const expiresAt = new Date(Date.now() + SESSION_SECONDS * 1000)
  await db.insert(sessions).values({ id: hashToken(token), userId, expiresAt })
  return token
}

export async function findUserBySession(token: string): Promise<PublicUser | null> {
  const [user] = await db
    .select(publicColumns)
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.id, hashToken(token)), gt(sessions.expiresAt, new Date())))
  return user ?? null
}

export async function deleteSession(token: string) {
  await db.delete(sessions).where(eq(sessions.id, hashToken(token)))
}