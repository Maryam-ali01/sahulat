import { Link, Outlet } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Logo } from '@/components/ui'
import { images } from '@/lib/images'
import { paths } from '@/lib/paths'

export function AuthLayout({
  panelTitle = 'Simpler. Smarter. Together.',
  panelText,
  image = images.minarEPakistan,
  children,
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative hidden overflow-hidden bg-emerald-900 lg:flex lg:flex-col lg:items-center lg:justify-center lg:p-12">
        <img
          src={image}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-35 mix-blend-luminosity"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-900/70 via-emerald-900/60 to-emerald-950/95" />
        <div className="relative z-10 text-center">
          <Link to={paths.home} aria-label="Sahulat home">
            <Logo tone="light" size="lg" className="justify-center" />
          </Link>
          <h2 className="mt-8 font-display text-3xl font-bold text-white">{panelTitle}</h2>
          {panelText && (
            <p className="mx-auto mt-3 max-w-xs text-sm text-emerald-100/90">{panelText}</p>
          )}
        </div>
      </aside>

      <main className="flex items-center justify-center bg-white px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center justify-between">
            <Link to={paths.home} className="lg:hidden" aria-label="Sahulat home">
              <Logo size="md" />
            </Link>
            <Link
              to={paths.home}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-emerald-700 lg:ml-auto"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to home
            </Link>
          </div>
          {children || <Outlet />}
        </div>
      </main>
    </div>
  )
}
