import { useMemo } from 'react'
import { timeSlots } from '@/data/mockData'
import { addDays, formatDate, slotToHour, toDateKey } from '@/lib/dates'
import { cn } from '@/lib/cn'

function isTaken(seed) {
  let value = 11

  for (let index = 0; index < seed.length; index += 1) {
    value = (value * 33 + seed.charCodeAt(index)) >>> 0
  }

  return value % 5 === 0
}

export function SchedulePicker({ value, onChange, seed = '', availableSlots }) {
  const days = useMemo(() => {
    const today = new Date()

    return Array.from({ length: 7 }, (_, index) => addDays(today, index))
  }, [])

  const todayKey = toDateKey(new Date())
  const currentHour = new Date().getHours()

  function slotState(date, slot) {
    if (date === todayKey && slotToHour(slot) <= currentHour + 1) return 'past'
    if (availableSlots) {
      return availableSlots.some((item) => item.date === date && item.time === slot && item.available)
        ? 'open'
        : 'taken'
    }
    if (isTaken(`${seed}${date}${slot}`)) return 'taken'

    return 'open'
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-sm font-medium text-ink-700">Choose a date</p>
        <div className="scrollbar-thin flex gap-2 overflow-x-auto pb-1">
          {days.map((day) => {
            const key = toDateKey(day)
            const selected = value.date === key

            return (
              <button
                key={key}
                type="button"
                aria-pressed={selected}
                onClick={() => onChange({ date: key, time: '' })}
                className={cn(
                  'flex min-w-[68px] flex-col items-center rounded-xl border px-3 py-2.5 transition-all',
                  selected
                    ? 'border-emerald-700 bg-emerald-700 text-white shadow-soft'
                    : 'border-surface-border bg-white text-ink-700 hover:border-emerald-300',
                )}
              >
                <span className="text-xs font-medium opacity-80">
                  {key === todayKey ? 'Today' : formatDate(day, { weekday: 'short' })}
                </span>
                <span className="font-display text-lg font-bold">{day.getDate()}</span>
                <span className="text-xs opacity-80">{formatDate(day, { month: 'short' })}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-ink-700">Choose a time slot</p>
        {value.date ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(availableSlots
              ? [...new Set(availableSlots.filter((item) => item.date === value.date).map((item) => {
                  const hour = Number(item.time.slice(0, 2))
                  const minute = item.time.slice(3)
                  const normalizedHour = hour % 12 || 12
                  return `${normalizedHour}:${minute} ${hour >= 12 ? 'PM' : 'AM'}`
                }))]
              : timeSlots
            ).map((slot) => {
              const state = slotState(value.date, slot)
              const selected = value.time === slot

              return (
                <button
                  key={slot}
                  type="button"
                  disabled={state !== 'open'}
                  aria-pressed={selected}
                  onClick={() => onChange({ date: value.date, time: slot })}
                  className={cn(
                    'rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all',
                    selected && 'border-emerald-700 bg-emerald-700 text-white shadow-soft',
                    !selected && state === 'open' && 'border-surface-border bg-white text-ink-700 hover:border-emerald-300',
                    state !== 'open' && 'cursor-not-allowed border-surface-border bg-surface-muted text-ink-300 line-through',
                  )}
                >
                  {slot}
                </button>
              )
            })}
          </div>
        ) : (
          <p className="rounded-xl bg-surface-muted p-3 text-sm text-ink-500">Pick a date to see available slots.</p>
        )}
      </div>
    </div>
  )
}
