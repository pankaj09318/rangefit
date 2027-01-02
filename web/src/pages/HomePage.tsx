import { useState } from 'react'
import { useAuth } from '../auth/context'

// Temporary page. The real dashboard replaces it in milestone 6.
export function HomePage() {
  const { user, logout } = useAuth()
  const [error, setError] = useState('')

  async function handleLogout() {
    try {
      await logout()
    } catch (caught) {
      setError((caught as Error).message)
    }
  }

  return (
    <main className="card">
      <h1>RangeFit</h1>
      <p>You are logged in as {user?.name}.</p>
      {error && <p role="alert" className="alert">{error}</p>}
      <button type="button" className="primary" onClick={handleLogout}>
        Log out
      </button>
    </main>
  )
}