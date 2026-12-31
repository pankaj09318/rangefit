import { useEffect, useState } from 'react'

function App() {
  const [message, setMessage] = useState('Checking the server...')

  useEffect(() => {
    fetch('/api/health')
      .then((response) => {
        if (!response.ok) throw new Error('Server error')
        return response.json()
      })
      .then((data) => setMessage(`Connected to ${data.app}`))
      .catch(() => setMessage('Cannot reach the server. Is the API running?'))
  }, [])

  return (
    <main>
      <h1>RangeFit</h1>
      <p>Honest calorie ranges for Nepali meals.</p>
      <p role="status">{message}</p>
    </main>
  )
}

export default App