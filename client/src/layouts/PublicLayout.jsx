import { Outlet } from 'react-router-dom'
import { Navbar, Footer } from '@/components/layout'

export function PublicLayout() {
  return (
    <div id="top" className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
