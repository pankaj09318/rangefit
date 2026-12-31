import { z } from 'zod'

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email('Enter a valid email'))

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name is too short').max(60, 'Name is too long'),
  email,
  // bcrypt only reads the first 72 bytes of a password
  password: z
    .string()
    .min(8, 'Password needs at least 8 characters')
    .refine((value) => Buffer.byteLength(value) <= 72, 'Password is too long'),
  confirmAdult: z.literal(true, 'You must be 18 or older'),
})

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password'),
})