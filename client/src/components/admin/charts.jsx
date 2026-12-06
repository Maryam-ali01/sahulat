import { useState } from 'react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, LabelList, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Card, SegmentedTabs } from '@/components/ui'
import { STATUS_COLORS } from '@/data/adminData'
import { statusMeta } from '@/lib/booking'
import { compact, compactPKR } from '@/lib/adminAnalytics'
import { formatPKR } from '@/lib/format'
import { cn } from '@/lib/cn'

export const palette = { green: '#0b7a41', mint: '#34d17f', pale: '#a6f3c5', gold: '#e9a21b', grid: '#e3ebe6', ink: '#5f7068' }
const animate = typeof window === 'undefined' || !window.matchMedia('(prefers-reduced-motion: reduce)').matches
const tick = { fontSize: 11, fill: palette.ink }
const axis = { tickLine: false, axisLine: false, tick }

export function ChartCard({ title, description, action, className, children }) {
  return (
    <Card className={cn('flex min-w-0 flex-col', className)}>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h3 className="text-heading-sm">{title}</h3>
          {description && <p className="mt-0.5 text-sm text-ink-500">{description}</p>}
        </div>
        {action && <div className="w-full shrink-0 sm:w-auto">{action}</div>}
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </Card>
  )
}

function Tip({ active, payload, label, format = (v) => v, title }) {
  if (!active || !payload?.length) return null
  return (
    <div className="min-w-[150px] rounded-xl border border-surface-border bg-white/95 px-3.5 py-2.5 text-xs shadow-lift backdrop-blur">
      <p className="mb-1.5 font-display text-[13px] font-bold text-ink-900">{title || label}</p>
      {payload.filter((p) => p.value != null).map((p) => (
        <p key={p.dataKey + p.name} className="flex items-center justify-between gap-4 py-0.5 text-ink-500">
          <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full" style={{ background: p.color || p.payload?.fill }} />{p.name}</span>
          <span className="font-semibold text-ink-900">{format(p.value, p)}</span>
        </p>
      ))}
    </div>
  )
}

const metrics = [
  { value: 'revenue', label: 'Revenue' },
  { value: 'fee', label: 'Platform fee' },
  { value: 'bookings', label: 'Bookings' },
]

export function RevenueChart({ series, mode }) {
  const [metric, setMetric] = useState('revenue')
  const [compare, setCompare] = useState(true)
  const prevKey = metric === 'revenue' ? 'prevRevenue' : metric === 'fee' ? 'prevFee' : 'prevBookings'
  const money = metric !== 'bookings'
  const fmt = (v) => (money ? formatPKR(v) : v.toLocaleString('en-US'))

  return (
    <ChartCard
      title="Revenue overview"
      description={`Per ${mode}. Hover to inspect, toggle the comparison below.`}
      action={<SegmentedTabs items={metrics} value={metric} onChange={setMetric} className="sm:min-w-[270px]" />}
    >
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={series} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
            <defs>
              <linearGradient id="gRev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={palette.green} stopOpacity={0.35} />
                <stop offset="100%" stopColor={palette.green} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke={palette.grid} strokeDasharray="3 5" />
            <XAxis dataKey="label" {...axis} minTickGap={24} />
            <YAxis {...axis} width={52} tickFormatter={(v) => (money ? compact(v) : v)} />
            <Tooltip content={<Tip format={fmt} />} cursor={{ stroke: palette.green, strokeDasharray: '4 4' }} />
            {compare && <Area dataKey={prevKey} name="Previous period" stroke={palette.gold} strokeWidth={2} strokeDasharray="5 5" fill="none" dot={false} isAnimationActive={animate} />}
            <Area dataKey={metric} name={metrics.find((m) => m.value === metric).label} stroke={palette.green} strokeWidth={2.5} fill="url(#gRev)" activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }} isAnimationActive={animate} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <label className="mt-3 inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink-500">
        <input type="checkbox" checked={compare} onChange={(e) => setCompare(e.target.checked)} className="h-4 w-4 accent-emerald-700" />
        Compare with previous period
      </label>
    </ChartCard>
  )
}

export function MonthlyBookingsChart({ data }) {
  return (
    <ChartCard title="Monthly bookings" description="Trailing 12 months, split by outcome. The latest month is month to date.">
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }} barCategoryGap="22%">
            <CartesianGrid vertical={false} stroke={palette.grid} strokeDasharray="3 5" />
            <XAxis dataKey="label" {...axis} minTickGap={14} tick={{ ...tick, fontSize: 10 }} />
            <YAxis {...axis} width={44} tickFormatter={compact} />
            <Tooltip content={<Tip format={(v) => v.toLocaleString('en-US')} />} cursor={{ fill: '#ecfdf3' }} />
            <Bar dataKey="completed" name="Completed" stackId="a" fill={palette.green} isAnimationActive={animate} />
            <Bar dataKey="other" name="In progress or upcoming" stackId="a" fill={palette.mint} isAnimationActive={animate} />
            <Bar dataKey="cancelled" name="Cancelled" stackId="a" fill="#f4a5a8" radius={[6, 6, 0, 0]} isAnimationActive={animate} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}

export function CategoryDonut({ data }) {
  const [hover, setHover] = useState(null)
  const total = data.reduce((s, d) => s + d.value, 0)
  const shown = hover != null ? data[hover] : null

  return (
    <ChartCard title="Bookings by category" description="Share of non-cancelled bookings">
      <div className="relative mx-auto h-56 max-w-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius="68%" outerRadius="94%" paddingAngle={3} cornerRadius={7} stroke="none" onMouseLeave={() => setHover(null)} isAnimationActive={animate}>
              {data.map((d, i) => <Cell key={d.key} fill={d.color} fillOpacity={hover == null || hover === i ? 1 : 0.3} onMouseEnter={() => setHover(i)} style={{ transition: 'fill-opacity .2s' }} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-display text-2xl font-extrabold text-ink-900">{(shown ? shown.value : total).toLocaleString('en-US')}</span>
          <span className="max-w-[90px] text-[11px] leading-tight text-ink-500">{shown ? shown.name : 'Total bookings'}</span>
        </div>
      </div>
      <ul className="mt-4 space-y-2">
        {data.map((d, i) => (
          <li key={d.key} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2 text-ink-700"><i className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />{d.name}</span>
            <span className="font-semibold text-ink-900">{total ? Math.round((d.value / total) * 100) : 0}%<span className="ml-2 font-normal text-ink-400">{compactPKR(d.revenue)}</span></span>
          </li>
        ))}
      </ul>
    </ChartCard>
  )
}

export function StatusChart({ data }) {
  const rows = data.map((d) => ({ ...d, name: statusMeta[d.key].label, fill: STATUS_COLORS[d.key] }))
  return (
    <ChartCard title="Booking status" description="Where bookings stand in this period">
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 44, left: 0, bottom: 0 }} barCategoryGap="24%">
            <XAxis type="number" hide />
            <YAxis type="category" dataKey="name" {...axis} width={78} tick={{ ...tick, fill: '#33443b', fontSize: 12 }} />
            <Tooltip content={<Tip format={(v) => v.toLocaleString('en-US')} />} cursor={{ fill: '#f5f8f6' }} />
            <Bar dataKey="value" name="Bookings" radius={[0, 8, 8, 0]} minPointSize={6} background={{ fill: '#f5f8f6', radius: 8 }} isAnimationActive={animate}>
              {rows.map((r) => <Cell key={r.key} fill={r.fill} />)}
              <LabelList dataKey="value" position="right" formatter={(v) => v.toLocaleString('en-US')} style={{ fontSize: 11, fontWeight: 700, fill: '#0f1f17' }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}

export function GrowthChart({ data }) {
  return (
    <ChartCard title="Customer growth" description="Total customers (left) and new sign-ups (right)">
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 0, left: -8, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke={palette.grid} strokeDasharray="3 5" />
            <XAxis dataKey="label" {...axis} minTickGap={28} />
            <YAxis yAxisId="l" {...axis} width={46} tickFormatter={compact} domain={['dataMin', 'auto']} />
            <YAxis yAxisId="r" orientation="right" {...axis} width={40} tickFormatter={compact} />
            <Tooltip content={<Tip format={(v) => v.toLocaleString('en-US')} />} cursor={{ stroke: palette.green, strokeDasharray: '4 4' }} />
            <Line yAxisId="l" dataKey="total" name="Total customers" stroke={palette.green} strokeWidth={2.75} dot={false} activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2 }} isAnimationActive={animate} />
            <Line yAxisId="r" dataKey="new" name="New sign-ups" stroke={palette.gold} strokeWidth={2} strokeDasharray="1 0" dot={false} activeDot={{ r: 4, stroke: '#fff', strokeWidth: 2 }} isAnimationActive={animate} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}

export function ServiceRevenueChart({ data }) {
  const shades = ['#04301c', '#0a4a2c', '#0b7a41', '#0a9a50', '#12b862', '#34d17f', '#6ee7a5', '#a6f3c5']
  return (
    <ChartCard title="Revenue by service" description="Top eight services this period">
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 56, left: 0, bottom: 0 }} barCategoryGap="22%">
            <XAxis type="number" hide />
            <YAxis type="category" dataKey="name" {...axis} width={112} tick={{ ...tick, fill: '#33443b', fontSize: 12 }} />
            <Tooltip content={<Tip format={formatPKR} />} cursor={{ fill: '#f5f8f6' }} />
            <Bar dataKey="revenue" name="Revenue" radius={[0, 8, 8, 0]} background={{ fill: '#f5f8f6', radius: 8 }} isAnimationActive={animate}>
              {data.map((d, i) => <Cell key={d.name} fill={shades[i]} />)}
              <LabelList dataKey="revenue" position="right" formatter={compactPKR} style={{ fontSize: 11, fontWeight: 700, fill: '#0f1f17' }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}
