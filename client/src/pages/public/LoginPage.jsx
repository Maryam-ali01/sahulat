import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Mail, Lock } from 'lucide-react'
import { AuthLayout } from '@/layouts'
import {
  Alert,
  Button,
  Checkbox,
  FacebookIcon,
  GoogleIcon,
  Input,
  SegmentedTabs,
} from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { useForm } from '@/hooks/useForm'
import { dashboardPaths, homeForRole } from '@/lib/paths'
import { isEmail } from '@/lib/validators'
import { isMockEnabled } from '@/services/authService'

const roles = [
  { value: 'customer', label: 'Customer' },
  { value: 'provider', label: 'Provider' },
  { value: 'admin', label: 'Admin' },
]

const initialValues = {
  email: '',
  password: '',
  remember: true,
}

function validate(values) {
  const errors = {}

  if (!isEmail(values.email)) {
    errors.email = 'Enter a valid email address'
  }

  if (values.password.length < (isMockEnabled ? 6 : 12)) {
    errors.password = `Password must be at least ${isMockEnabled ? 6 : 12} characters`
  }

  return errors
}

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, isAuthenticated, role: activeRole } = useAuth()
  const [role, setRole] = useState('customer')
  const [notice, setNotice] = useState(null)
  const bookingService = location.state?.service
  const bookingServiceId = location.state?.serviceId

  const fromPath = typeof location.state?.from === 'string' ? location.state.from : null

  function targetFor(userRole) {
    if (userRole === 'customer' && bookingServiceId) return dashboardPaths.book(bookingServiceId)

    const home = homeForRole(userRole)

    if (fromPath && (fromPath === home || fromPath.startsWith(`${home}/`))) return fromPath

    return home
  }

  const form = useForm({
    initialValues,
    validate,
    onSubmit: async (values) => {
      setNotice(null)

      try {
        const user = await login({
          email: values.email.trim(),
          password: values.password,
          role,
        })
        navigate(targetFor(user.role), { replace: true })
      } catch (error) {
        setNotice({ tone: 'error', message: error.message })
      }
    },
  })

  function handleSocial(provider) {
    setNotice({
      tone: 'info',
      message: `${provider} sign-in is not configured for this project.`,
    })
  }

  if (isAuthenticated) {
    return <Navigate to={targetFor(activeRole)} replace />
  }

  return (
    <AuthLayout panelText="Pakistan's smart services platform.">
      <h1 className="text-heading-lg sm:text-display-md">Welcome Back!</h1>
      <p className="mt-1 text-sm text-ink-500">Login to your account</p>

      {bookingService && (
        <Alert tone="info" className="mt-5">
          Login to continue booking {bookingService}.
        </Alert>
      )}

      <SegmentedTabs items={roles} value={role} onChange={setRole} className="mt-6" />

      {notice && (
        <Alert tone={notice.tone} className="mt-5">
          {notice.message}
        </Alert>
      )}

      <form onSubmit={form.handleSubmit} noValidate className="mt-6 space-y-4">
        <Input
          label="Email Address"
          name="email"
          type="email"
          icon={Mail}
          autoComplete="email"
          placeholder="you@example.com"
          value={form.values.email}
          error={form.errors.email}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
        />
        <Input
          label="Password"
          name="password"
          type="password"
          icon={Lock}
          autoComplete="current-password"
          placeholder="Enter your password"
          value={form.values.password}
          error={form.errors.password}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
        />
        <div className="flex items-center justify-between">
          <Checkbox
            name="remember"
            label="Remember me"
            checked={form.values.remember}
            onChange={form.handleChange}
          />
          <button
            type="button"
            onClick={() =>
              setNotice({
                tone: 'info',
                message: 'Password reset is not configured for this project. Contact support for help.',
              })
            }
            className="text-xs font-semibold text-emerald-700 hover:underline"
          >
            Forgot Password?
          </button>
        </div>
        <Button type="submit" size="lg" fullWidth loading={form.submitting}>
          {form.submitting ? 'Logging in...' : 'Login'}
        </Button>
      </form>

      {isMockEnabled && (
        <p className="mt-3 text-center text-xs text-ink-400">
          Demo mode: any valid email and a password of 6+ characters will work.
        </p>
      )}

      <div className="my-6 flex items-center gap-3 text-xs text-ink-400">
        <span className="h-px flex-1 bg-surface-border" />
        or continue with
        <span className="h-px flex-1 bg-surface-border" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button variant="outline" leftIcon={GoogleIcon} onClick={() => handleSocial('Google')}>
          Google
        </Button>
        <Button variant="outline" leftIcon={FacebookIcon} onClick={() => handleSocial('Facebook')}>
          Facebook
        </Button>
      </div>

      <p className="mt-6 text-center text-sm text-ink-500">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="font-semibold text-emerald-700 hover:underline">
          Register
        </Link>
      </p>
    </AuthLayout>
  )
}
