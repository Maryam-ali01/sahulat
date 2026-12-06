import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { Logo, Button } from '@/components/ui'
import { publicLinks } from '@/lib/navigation'
import { cn } from '@/lib/cn'
import { homeForRole } from '@/lib/paths'
import { useAuth } from '@/context/AuthContext'

export function Navbar({ sticky = true }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const { isAuthenticated, role } = useAuth()

  useEffect(() => {
    setOpen(false)
  }, [location.pathname, location.hash])

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 8)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header
      className={cn(
        'top-0 z-40 w-full transition-all duration-300',
        sticky && 'sticky',
        scrolled || open
          ? 'border-b border-surface-border bg-white/90 shadow-soft backdrop-blur-lg'
          : 'border-b border-transparent bg-white/70 backdrop-blur-md',
      )}
    >
      <div className="container flex h-16 items-center justify-between lg:h-[72px]">
        <Link to="/" aria-label="Sahulat home">
          <Logo size="md" />
        </Link>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Main navigation">
          {publicLinks.map((link) => (
            <NavLink
              key={link.label}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                cn(
                  'text-sm font-medium transition-colors hover:text-emerald-700',
                  isActive && !link.to.includes('#') ? 'text-emerald-700' : 'text-ink-700',
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {isAuthenticated ? (
            <Button as={Link} to={homeForRole(role)} size="sm">
              Go to Dashboard
            </Button>
          ) : (
            <>
              <Button as={Link} to="/login" variant="outline" size="sm">
                Login
              </Button>
              <Button as={Link} to="/register" size="sm">
                Get Started
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-ink-700 hover:bg-surface-muted lg:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="animate-fade-up border-t border-surface-border bg-white lg:hidden">
          <nav className="container flex flex-col gap-1 py-4" aria-label="Mobile navigation">
            {publicLinks.map((link) => (
              <NavLink
                key={link.label}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  cn(
                    'rounded-xl px-3 py-3 text-sm font-medium hover:bg-emerald-50 hover:text-emerald-800',
                    isActive && !link.to.includes('#') ? 'bg-emerald-50 text-emerald-800' : 'text-ink-700',
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
            {isAuthenticated ? (
              <div className="mt-3">
                <Button as={Link} to={homeForRole(role)} fullWidth>
                  Go to Dashboard
                </Button>
              </div>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-3">
                <Button as={Link} to="/login" variant="outline">
                  Login
                </Button>
                <Button as={Link} to="/register">
                  Get Started
                </Button>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
