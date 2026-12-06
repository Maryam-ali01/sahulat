import { api, setToken } from './api'

export const isMockEnabled = import.meta.env.VITE_USE_MOCK === 'true'

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds))
}

function nameFromEmail(email) {
  const local = email.split('@')[0].replace(/[._-]+/g, ' ')
  return local
    .split(' ')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export async function loginRequest({ email, password, role }) {
  if (!isMockEnabled) {
    const result = await api.post('/auth/login', { email, password })
    setToken(result.token)
    return result.user
  }

  await wait(900)

  return {
    name: nameFromEmail(email),
    email,
    role,
  }
}

export async function registerRequest(payload) {
  if (!isMockEnabled) {
    const result = await api.post('/auth/register', {
      name: payload.fullName,
      email: payload.email,
      password: payload.password,
      role: payload.role,
      phone: payload.phone,
      area: payload.area || '',
      address: payload.address,
      serviceType: payload.serviceType,
    })
    setToken(result.token)
    return result.user
  }

  await wait(1100)

  return {
    name: payload.fullName,
    email: payload.email,
    role: payload.role,
    phone: payload.phone,
    address: payload.address,
  }
}
