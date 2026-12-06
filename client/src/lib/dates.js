const pad = (n) => String(n).padStart(2, '0')

export function toDateKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function parseDateKey(key) {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function toDate(value) {
  if (value instanceof Date) {
    return value
  }

  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return parseDateKey(value)
  }

  return new Date(value)
}

export function formatDate(value, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  return toDate(value).toLocaleDateString('en-GB', options)
}

export function formatTime(value) {
  return toDate(value).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

export function formatDateTime(value) {
  return `${formatDate(value)}, ${formatTime(value)}`
}

export function timeAgo(value) {
  const seconds = Math.max(0, Math.round((Date.now() - new Date(value).getTime()) / 1000))

  if (seconds < 60) return 'Just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hr ago`
  if (seconds < 86400 * 7) return `${Math.floor(seconds / 86400)} d ago`

  return formatDate(value)
}

export function addDays(date, amount) {
  const next = new Date(date)
  next.setDate(next.getDate() + amount)
  return next
}

export function slotToHour(slot) {
  const [time, meridiem] = slot.split(' ')
  let hour = Number(time.split(':')[0])

  if (meridiem === 'PM' && hour !== 12) hour += 12
  if (meridiem === 'AM' && hour === 12) hour = 0

  return hour
}
