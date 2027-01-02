// Every call to the server goes through this one function
export async function api<T>(path: string, body?: unknown, method?: 'POST'): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      method: method ?? (body ? 'POST' : 'GET'),
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('Cannot reach the server. Check your connection.')
  }

  const data = await response.json().catch(() => null)
  if (!response.ok || !data) {
    throw new Error(data?.error ?? 'Something went wrong. Please try again.')
  }
  return data as T
}