import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Alert, Card, CardHeader } from '@/components/ui'
import { PageHeader, Toggle } from '@/components/dashboard/Primitives'
import { useToast } from '@/components/dashboard/Toast'
import { weekDays } from '@/data/providerSeed'
import { toDateKey } from '@/lib/dates'
import { cn } from '@/lib/cn'
import { useProvider } from '@/store/ProviderContext'
import { isMockEnabled } from '@/services/authService'

const hours = Array.from({ length: 17 }, (_, i) => `${String(i + 6).padStart(2, '0')}:00`)
const selectCls = 'h-9 rounded-lg border border-surface-border bg-white px-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-100 disabled:bg-surface-muted disabled:text-ink-300'

export function ProviderAvailabilityPage() {
  const { data, actions, error } = useProvider()
  const toast = useToast()
  const { availability: av, jobs } = data
  const [cursor, setCursor] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const todayKey = toDateKey(new Date())

  const jobDays = useMemo(() => {
    const map = {}
    jobs.filter((j) => ['accepted', 'on_the_way', 'in_progress'].includes(j.status)).forEach((j) => { map[j.date] = (map[j.date] || 0) + 1 })
    return map
  }, [jobs])

  const first = (cursor.getDay() + 6) % 7
  const daysInMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate()
  const cells = [...Array(first).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)]

  function dayState(day) {
    const date = new Date(cursor.getFullYear(), cursor.getMonth(), day)
    const key = toDateKey(date)
    const weekday = weekDays[(date.getDay() + 6) % 7]
    if (key < todayKey) return { key, state: 'past' }
    if (av.blocked.includes(key)) return { key, state: 'blocked' }
    if (!av.weekly[weekday].on) return { key, state: 'off' }
    return { key, state: 'open' }
  }

  function clickDay(day) {
    const { key, state } = dayState(day)
    if (state === 'past' || state === 'off') return
    actions.toggleBlocked(key)
    toast(state === 'blocked' ? 'Day reopened for bookings.' : 'Day blocked. No new requests for this date.', 'info')
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader title="Availability Calendar" description="Set your weekly hours and block days you cannot work." />
      {error && <Alert tone="error">{error}</Alert>}
      {!isMockEnabled && <Alert tone="info">Weekly hours publish booking slots for the next seven days. Blocking individual dates and pausing all requests are not available in the connected backend yet.</Alert>}

      {isMockEnabled && <Card className="divide-y divide-surface-border py-2 sm:py-3">
        <Toggle
          checked={av.accepting}
          onChange={(v) => { actions.setAccepting(v); toast(v ? 'You are accepting new requests.' : 'New requests paused.', 'info') }}
          label="Accepting new requests"
          description="Turn off to pause all incoming bookings, for example while you are on leave."
        />
      </Card>}

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader title="Weekly hours" description="Applies every week." />
          <ul className="space-y-2.5">
            {weekDays.map((d) => {
              const row = av.weekly[d]
              return (
                <li key={d} className="flex flex-wrap items-center gap-2">
                  <button
                    type="button" role="switch" aria-checked={row.on} aria-label={`${d} available`}
                    onClick={() => actions.setDay(d, { on: !row.on })}
                    className={cn('w-24 rounded-lg px-3 py-2 text-left text-sm font-semibold', row.on ? 'bg-emerald-50 text-emerald-800' : 'bg-surface-muted text-ink-400')}
                  >
                    {d.slice(0, 3)}
                  </button>
                  <select aria-label={`${d} start`} disabled={!row.on} value={row.start} onChange={(e) => actions.setDay(d, { start: e.target.value, end: e.target.value >= row.end ? hours[Math.min(hours.indexOf(e.target.value) + 1, hours.length - 1)] : row.end })} className={selectCls}>
                    {hours.slice(0, -1).map((h) => <option key={h}>{h}</option>)}
                  </select>
                  <span className="text-ink-400">to</span>
                  <select aria-label={`${d} end`} disabled={!row.on} value={row.end} onChange={(e) => actions.setDay(d, { end: e.target.value })} className={selectCls}>
                    {hours.filter((h) => h > row.start).map((h) => <option key={h}>{h}</option>)}
                  </select>
                </li>
              )
            })}
          </ul>
        </Card>

        {isMockEnabled && <Card className="lg:col-span-3">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-heading-sm">{cursor.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</h3>
            <div className="flex gap-1">
              <button type="button" aria-label="Previous month" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))} className="rounded-lg p-2 hover:bg-surface-muted"><ChevronLeft className="h-4 w-4" /></button>
              <button type="button" aria-label="Next month" onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))} className="rounded-lg p-2 hover:bg-surface-muted"><ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1.5 text-center">
            {weekDays.map((d) => <span key={d} className="pb-1 text-xs font-semibold text-ink-400">{d.slice(0, 3)}</span>)}
            {cells.map((day, i) => {
              if (!day) return <span key={`e${i}`} />
              const { key, state } = dayState(day)
              const jobsCount = jobDays[key]
              return (
                <button
                  key={key} type="button" onClick={() => clickDay(day)} disabled={state === 'past' || state === 'off'}
                  aria-label={`${key}, ${state}${jobsCount ? `, ${jobsCount} job` : ''}`}
                  className={cn(
                    'relative flex aspect-square flex-col items-center justify-center rounded-xl text-sm font-semibold transition-colors',
                    state === 'open' && 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100',
                    state === 'blocked' && 'bg-red-50 text-red-600 line-through hover:bg-red-100',
                    (state === 'off' || state === 'past') && 'text-ink-300',
                    key === todayKey && 'ring-2 ring-emerald-600',
                  )}
                >
                  {day}
                  {jobsCount && <span className="absolute bottom-1.5 h-1.5 w-1.5 rounded-full bg-emerald-700" />}
                </button>
              )
            })}
          </div>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-500">
            <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded bg-emerald-100" />Available</span>
            <span><i className="mr-1.5 inline-block h-2.5 w-2.5 rounded bg-red-100" />Blocked</span>
            <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-emerald-700" />Has a job</span>
          </div>
          <p className="mt-2 text-xs text-ink-400">Click an available day to block or reopen it.</p>
        </Card>}
      </div>
    </div>
  )
}
