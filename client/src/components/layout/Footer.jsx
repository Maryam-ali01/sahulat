import { Link } from 'react-router-dom'
import { Mail, Phone, MapPin } from 'lucide-react'
import { Logo } from '@/components/ui'
import { footerGroups } from '@/lib/navigation'

export function Footer() {
  return (
    <footer className="bg-emerald-950 text-emerald-100">
      <div className="container grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-5">
        <div className="sm:col-span-2">
          <Link to="/" aria-label="Sahulat home">
            <Logo tone="light" size="md" />
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-emerald-200/80">
            Pakistan&apos;s smart services platform. Book, pay and track home services, health
            appointments, bills and tutoring in one place.
          </p>
          <ul className="mt-6 space-y-2.5 text-sm text-emerald-200/80">
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-emerald-400" />
              support@sahulat.pk
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-emerald-400" />
              +92 300 1234567
            </li>
            <li className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 text-emerald-400" />
              Karachi, Pakistan
            </li>
          </ul>
        </div>

        {footerGroups.map((group) => (
          <div key={group.title}>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              {group.title}
            </h4>
            <ul className="mt-4 space-y-3">
              {group.links.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-sm text-emerald-200/80 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-emerald-800/60">
        <div className="container flex flex-col items-center justify-between gap-2 py-5 text-xs text-emerald-300/70 sm:flex-row">
          <p>&copy; 2026 Sahulat. All rights reserved.</p>
          <p>Simpler. Smarter. Together.</p>
        </div>
      </div>
    </footer>
  )
}
