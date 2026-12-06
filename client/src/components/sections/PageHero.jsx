import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { paths } from '@/lib/paths'

export function PageHero({ title, description, breadcrumb, children }) {
  return (
    <section className="relative overflow-hidden bg-brand-gradient text-white">
      <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-emerald-400/10" />
      <div className="container relative py-12 sm:py-16">
        <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1.5 text-sm text-emerald-100">
          <Link to={paths.home} className="hover:text-white">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-medium text-white">{breadcrumb || title}</span>
        </nav>
        <h1 className="max-w-2xl font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        {description && <p className="mt-4 max-w-2xl text-base text-emerald-100 sm:text-lg">{description}</p>}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  )
}
