import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/cn'

export function FaqList({ items }) {
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <div className="divide-y divide-surface-border overflow-hidden rounded-2xl border border-surface-border bg-white shadow-soft">
      {items.map((item, index) => {
        const open = openIndex === index

        return (
          <div key={item.question}>
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpenIndex(open ? -1 : index)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
            >
              <span className="text-sm font-semibold text-ink-900 sm:text-base">{item.question}</span>
              <ChevronDown
                className={cn(
                  'h-5 w-5 shrink-0 text-emerald-700 transition-transform duration-200',
                  open && 'rotate-180',
                )}
              />
            </button>
            {open && (
              <p className="animate-fade-up px-5 pb-5 text-sm leading-relaxed text-ink-500">
                {item.answer}
              </p>
            )}
          </div>
        )
      })}
    </div>
  )
}
