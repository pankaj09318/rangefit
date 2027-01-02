import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../auth/context'
import { Field } from '../components/Field'

type Errors = { name?: string; email?: string; password?: string; adult?: string }

export function SignupPage() {
  const { register } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [adult, setAdult] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)

  // Quick checks in the browser. The server checks everything again.
  function validate() {
    const found: Errors = {}
    if (name.trim().length < 2) found.name = 'Enter your name'
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) found.email = 'Enter a valid email'
    if (password.length < 8) found.password = 'Password needs at least 8 characters'
    if (!adult) found.adult = 'You must be 18 or older'
    setErrors(found)
    return Object.keys(found).length === 0
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setServerError('')
    if (!validate()) return

    setBusy(true)
    try {
      await register(name, email, password, adult)
    } catch (error) {
      setServerError((error as Error).message)
      setBusy(false)
    }
  }

  return (
    <main className="card">
      <h1>RangeFit</h1>
      <p>Honest calorie ranges for Nepali meals.</p>
      <h2>Create account</h2>
      {serverError && <p role="alert" className="alert">{serverError}</p>}

      <form onSubmit={handleSubmit} noValidate>
        <Field label="Name" autoComplete="name" value={name} error={errors.name}
          onChange={(e) => setName(e.target.value)} />
        <Field label="Email" type="email" autoComplete="email" value={email} error={errors.email}
          onChange={(e) => setEmail(e.target.value)} />
        <Field label="Password" type="password" autoComplete="new-password" value={password}
          error={errors.password} onChange={(e) => setPassword(e.target.value)} />

        <label className="check">
          <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} />
          I am 18 or older
        </label>
        {errors.adult && <p className="field-error">{errors.adult}</p>}

        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p>
        <Link to="/login">I already have an account</Link>
      </p>
    </main>
  )
}