import { Link } from 'react-router-dom'
import { Button } from '@/components/ui'

export function CtaBanner({ title, description, primary, secondary, image, imageAlt = '' }) {
  return (
    <section className="section-padding bg-white">
      <div className="container">
        <div className="relative overflow-hidden rounded-3xl bg-brand-gradient text-white shadow-lift">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10" />
          <div className="relative grid items-center gap-8 p-8 sm:p-12 lg:grid-cols-2">
            <div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
                {title}
              </h2>
              <p className="mt-3 max-w-lg text-emerald-100">{description}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                {primary && (
                  <Button as={Link} to={primary.to} variant="light" size="lg">
                    {primary.label}
                  </Button>
                )}
                {secondary && (
                  <Button
                    as={Link}
                    to={secondary.to}
                    size="lg"
                    className="border border-white/40 bg-transparent text-white hover:bg-white/10 hover:shadow-none"
                  >
                    {secondary.label}
                  </Button>
                )}
              </div>
            </div>
            {image && (
              <div className="hidden overflow-hidden rounded-2xl lg:block">
                <img src={image} alt={imageAlt} className="aspect-[16/10] w-full object-cover" />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
