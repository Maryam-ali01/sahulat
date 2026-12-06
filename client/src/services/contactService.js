import { api } from './api'
import { isMockEnabled } from './authService'

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds))
}

export async function sendContactMessage(payload) {
  if (!isMockEnabled) {
    return api.post('/contact', payload)
  }

  await wait(1000)

  return {
    success: true,
  }
}
