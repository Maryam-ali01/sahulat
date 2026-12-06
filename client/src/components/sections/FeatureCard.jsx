import { Card } from '@/components/ui'

export function FeatureCard({ icon: Icon, title, description }) {
  return (
    <Card hover className="h-full">
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
        <Icon className="h-6 w-6" />
      </span>
      <h3 className="mt-4 text-heading-sm">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{description}</p>
    </Card>
  )
}

export function StepCard({ step, icon: Icon, title, description }) {
  return (
    <div className="relative rounded-2xl border border-surface-border bg-white p-6 text-center shadow-soft">
      <span className="absolute -top-4 left-1/2 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full bg-emerald-700 font-display text-sm font-bold text-white shadow-glow">
        {step}
      </span>
      <span className="mx-auto mt-2 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
        <Icon className="h-7 w-7" />
      </span>
      <h3 className="mt-4 text-heading-sm">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-ink-500">{description}</p>
    </div>
  )
}
