const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const phonePattern = /^(\+92|0)3\d{2}-?\d{7}$/
const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/

export function isEmail(value) {
  return emailPattern.test(value.trim())
}

export function isPakistaniPhone(value) {
  return phonePattern.test(value.replace(/\s/g, ''))
}

export function isStrongPassword(value) {
  return passwordPattern.test(value)
}

export function isFilled(value) {
  return value.trim().length > 0
}
