import { Star } from 'lucide-react'
import { Button } from './Button'
import { cn } from '@/lib/cn'

export function ServiceCard({
  image,
  title,
  description,
  price,
  rating,
  reviews,
  onBook,
  className,
}) {
  return (
    <article
      className={cn(
        'group overflow-hidden rounded-2xl border border-surface-border bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift',
        className,
      )}
    >
      <div className="aspect-[4/3] overflow-hidden bg-surface-muted">
        <img
          src={image}
          alt={title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="p-4">
        <h3 className="font-display text-base font-bold text-ink-900">{title}</h3>
        {description && <p className="mt-0.5 text-sm text-ink-500">{description}</p>}
        <p className="mt-3 font-display text-lg font-bold text-emerald-700">{price}</p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 text-sm">
            <Star className="h-4 w-4 fill-gold-400 text-gold-400" />
            <span className="font-semibold text-ink-900">{rating}</span>
            {reviews && <span className="text-ink-500">({reviews})</span>}
          </div>
          <Button size="sm" onClick={onBook}>
            Book Now
          </Button>
        </div>
      </div>
    </article>
  )
}

export function CategoryCard({ icon: Icon, title, description, onClick, className }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-4 rounded-2xl border border-surface-border bg-white p-4 text-left shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-card',
        className,
      )}
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
        <Icon className="h-6 w-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-sm font-bold text-ink-900">{title}</span>
        <span className="block truncate text-xs text-ink-500">{description}</span>
      </span>
    </button>
  )
}
