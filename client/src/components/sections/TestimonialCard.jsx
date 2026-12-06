import { Star } from 'lucide-react'
import { Avatar, Card } from '@/components/ui'

export function TestimonialCard({ quote, name, role, city }) {
  return (
    <Card className="flex h-full flex-col">
      <div className="flex gap-0.5" aria-label="5 out of 5 stars">
        {[0, 1, 2, 3, 4].map((index) => (
          <Star key={index} className="h-4 w-4 fill-gold-400 text-gold-400" />
        ))}
      </div>
      <p className="mt-4 flex-1 text-sm leading-relaxed text-ink-700">&ldquo;{quote}&rdquo;</p>
      <div className="mt-5 flex items-center gap-3 border-t border-surface-border pt-4">
        <Avatar name={name} size="md" />
        <div>
          <p className="text-sm font-semibold text-ink-900">{name}</p>
          <p className="text-xs text-ink-500">
            {role} &middot; {city}
          </p>
        </div>
      </div>
    </Card>
  )
}
