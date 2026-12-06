const baseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '')

const tokenKey = 'sahulat_token'

export function getToken() {
  try {
    return localStorage.getItem(tokenKey)
  } catch {
    return null
  }
}

export function setToken(token) {
  try {
    localStorage.setItem(tokenKey, token)
  } catch {
    return
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(tokenKey)
  } catch {
    return
  }
}

async function request(path, options = {}) {
  const token = getToken()
  const headers = new Headers(options.headers || {})

  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers,
  })

  const body = await response.json().catch(() => null)

  if (!response.ok) {
    const message = body?.error?.message || body?.message || 'Request failed'
    const error = new Error(message)
    error.status = response.status
    throw error
  }

  return body?.data ?? body
}

export const api = {
  get: (path) => request(path),
  post: (path, body, extraHeaders = {}) =>
    request(path, {
      method: 'POST',
      body: JSON.stringify(body),
      headers: extraHeaders,
    }),
  put: (path, body) =>
    request(path, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  patch: (path, body) =>
    request(path, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
  delete: (path) =>
    request(path, {
      method: 'DELETE',
    }),
  upload: (path, formData) =>
    request(path, {
      method: 'POST',
      body: formData,
    }),
}
