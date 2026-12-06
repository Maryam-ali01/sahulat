export function StatsBand({ items }) {
  return (
    <section className="bg-brand-gradient text-white">
      <div className="container grid grid-cols-2 gap-8 py-12 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="text-center">
            <p className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              {item.value}
            </p>
            <p className="mt-1 text-sm text-emerald-100">{item.label}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
