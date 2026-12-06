import { cn } from '@/lib/cn'

export function SectionHeading({ eyebrow, title, description, align = 'center', className }) {
  return (
    <div
      className={cn(
        'max-w-2xl',
        align === 'center' ? 'mx-auto text-center' : 'text-left',
        className,
      )}
    >
      {eyebrow && (
        <p className="mb-2 text-xs font-bold uppercase tracking-widest text-emerald-600">
          {eyebrow}
        </p>
      )}
      <h2 className="text-display-md-responsive">{title}</h2>
      {description && <p className="mt-3 text-base text-ink-500 sm:text-lg">{description}</p>}
    </div>
  )
}
