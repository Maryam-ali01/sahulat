import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, Lock } from 'lucide-react'
import { AuthLayout } from '@/layouts'
import { Button, Input, SegmentedTabs } from '@/components/ui'

const roles = [
  { value: 'customer', label: 'Customer' },
  { value: 'provider', label: 'Provider' },
  { value: 'admin', label: 'Admin' },
]

export function AuthDemoPage() {
  const [role, setRole] = useState('customer')

  function handleSubmit(event) {
    event.preventDefault()
  }

  return (
    <AuthLayout panelText="Pakistan's smart services platform.">
      <h1 className="text-heading-lg sm:text-display-md">Welcome Back!</h1>
      <p className="mt-1 text-sm text-ink-500">Login to your account</p>

      <SegmentedTabs items={roles} value={role} onChange={setRole} className="mt-6" />

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <Input label="Email Address" icon={Mail} type="email" placeholder="you@example.com" />
        <Input label="Password" icon={Lock} type="password" placeholder="Enter your password" />
        <div className="text-right">
          <a href="#forgot" className="text-xs font-semibold text-emerald-700 hover:underline">
            Forgot Password?
          </a>
        </div>
        <Button type="submit" size="lg" fullWidth>
          Login
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs text-ink-400">
        <span className="h-px flex-1 bg-surface-border" />
        or continue with
        <span className="h-px flex-1 bg-surface-border" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button variant="outline">Google</Button>
        <Button variant="outline">Facebook</Button>
      </div>

      <p className="mt-6 text-center text-sm text-ink-500">
        Don&apos;t have an account?{' '}
        <Link to="/design-system" className="font-semibold text-emerald-700 hover:underline">
          Register
        </Link>
      </p>
    </AuthLayout>
  )
}
