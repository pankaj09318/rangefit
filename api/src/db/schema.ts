import { pgTable, serial, text, integer, real, timestamp } from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role', { enum: ['user', 'admin'] }).notNull().default('user'),
  // Filled in later, on the profile setup screen
  heightCm: real('height_cm'),
  age: integer('age'),
  sex: text('sex', { enum: ['male', 'female'] }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
})