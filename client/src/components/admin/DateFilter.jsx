import { CalendarRange } from 'lucide-react'
import { PillTabs } from '@/components/ui'
import { getAdminData } from '@/data/adminData'
import { formatDate, parseDateKey } from '@/lib/dates'

const items = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
  { value: '12m', label: '12 months' },
  { value: 'custom', label: 'Custom' },
]
const field = 'h-10 rounded-xl border border-surface-border bg-white px-3 text-sm text-ink-900 focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-100'

export function DateFilter({ preset, onPreset, custom, onCustom, range }) {
  const { startKey, endKey } = getAdminData()
  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <PillTabs items={items} value={preset} onChange={onPreset} />
        <p className="flex items-center gap-2 text-sm font-medium text-ink-500">
          <CalendarRange className="h-4 w-4 text-emerald-700" />
          {formatDate(parseDateKey(range.from))} to {formatDate(parseDateKey(range.to))} · {range.days} days
        </p>
      </div>
      {preset === 'custom' && (
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-ink-500">From
            <input type="date" className={field} min={startKey} max={custom.to || endKey} value={custom.from} onChange={(e) => onCustom({ ...custom, from: e.target.value })} />
          </label>
          <label className="flex items-center gap-2 text-sm text-ink-500">To
            <input type="date" className={field} min={custom.from || startKey} max={endKey} value={custom.to} onChange={(e) => onCustom({ ...custom, to: e.target.value })} />
          </label>
        </div>
      )}
    </div>
  )
}
