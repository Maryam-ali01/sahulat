import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { User, Mail, Phone, MapPin, Lock } from 'lucide-react'
import { AuthLayout } from '@/layouts'
import { Alert, Button, Checkbox, Input, SegmentedTabs, Select } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { useForm } from '@/hooks/useForm'
import { images } from '@/lib/images'
import { homeForRole, paths } from '@/lib/paths'
import { isEmail, isFilled, isPakistaniPhone, isStrongPassword } from '@/lib/validators'
import { isMockEnabled } from '@/services/authService'

const roles = [
  { value: 'customer', label: 'Customer' },
  { value: 'provider', label: 'Provider' },
]

const serviceTypes = [
  { value: '', label: 'Select your service type' },
  { value: 'home', label: 'Home Services' },
  { value: 'health', label: 'Health Services' },
  { value: 'education', label: 'Education' },
]

const initialValues = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  serviceType: '',
  password: '',
  confirmPassword: '',
  acceptTerms: false,
}

export function RegisterPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { register, isAuthenticated, role: activeRole } = useAuth()
  const [role, setRole] = useState(params.get('role') === 'provider' ? 'provider' : 'customer')
  const [notice, setNotice] = useState(null)

  function validate(values) {
    const errors = {}

    if (!isFilled(values.fullName)) {
      errors.fullName = 'Please enter your full name'
    }

    if (!isEmail(values.email)) {
      errors.email = 'Enter a valid email address'
    }

    if (!isPakistaniPhone(values.phone)) {
      errors.phone = 'Enter a valid Pakistani phone number, e.g. 0300-1234567'
    }

    if (!isFilled(values.address)) {
      errors.address = 'Please enter your address'
    }

    if (role === 'provider' && !values.serviceType) {
      errors.serviceType = 'Choose the service you provide'
    }

    if (!isStrongPassword(values.password) || (!isMockEnabled && values.password.length < 12)) {
      errors.password = isMockEnabled
        ? 'Use 8+ characters with at least one letter and one number'
        : 'Use 12+ characters with at least one letter and one number'
    }

    if (values.confirmPassword !== values.password) {
      errors.confirmPassword = 'Passwords do not match'
    }

    if (!values.acceptTerms) {
      errors.acceptTerms = 'You must accept the terms to continue'
    }

    return errors
  }

  const form = useForm({
    initialValues,
    validate,
    onSubmit: async (values) => {
      setNotice(null)

      try {
        await register({
          role,
          fullName: values.fullName.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          address: values.address.trim(),
          serviceType: role === 'provider' ? values.serviceType : undefined,
          password: values.password,
        })
        navigate(homeForRole(role), { replace: true })
      } catch (error) {
        setNotice({ tone: 'error', message: error.message })
      }
    },
  })

  if (isAuthenticated) {
    return <Navigate to={homeForRole(activeRole)} replace />
  }

  return (
    <AuthLayout
      panelTitle="Join Sahulat"
      panelText="Be a part of Pakistan's smart services platform."
      image={images.house}
    >
      <h1 className="text-heading-lg sm:text-display-md">Create Account</h1>
      <p className="mt-1 text-sm text-ink-500">Choose your role</p>

      <SegmentedTabs items={roles} value={role} onChange={setRole} className="mt-6" />

      {notice && (
        <Alert tone={notice.tone} className="mt-5">
          {notice.message}
        </Alert>
      )}

      <form onSubmit={form.handleSubmit} noValidate className="mt-6 space-y-4">
        <Input
          label="Full Name"
          name="fullName"
          icon={User}
          autoComplete="name"
          placeholder="Your full name"
          value={form.values.fullName}
          error={form.errors.fullName}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
        />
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
          label="Phone Number"
          name="phone"
          type="tel"
          icon={Phone}
          autoComplete="tel"
          placeholder="0300-1234567"
          value={form.values.phone}
          error={form.errors.phone}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
        />
        <Input
          label="Address"
          name="address"
          icon={MapPin}
          autoComplete="street-address"
          placeholder="House #123, DHA Karachi"
          value={form.values.address}
          error={form.errors.address}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
        />
        {role === 'provider' && (
          <Select
            label="Service Type"
            name="serviceType"
            options={serviceTypes}
            value={form.values.serviceType}
            error={form.errors.serviceType}
            onChange={form.handleChange}
            onBlur={form.handleBlur}
          />
        )}
        <Input
          label="Password"
          name="password"
          type="password"
          icon={Lock}
          autoComplete="new-password"
          placeholder="Create a password"
          value={form.values.password}
          error={form.errors.password}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
        />
        <Input
          label="Confirm Password"
          name="confirmPassword"
          type="password"
          icon={Lock}
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={form.values.confirmPassword}
          error={form.errors.confirmPassword}
          onChange={form.handleChange}
          onBlur={form.handleBlur}
        />
        <Checkbox
          name="acceptTerms"
          label="I agree to the Terms of Service and Privacy Policy"
          checked={form.values.acceptTerms}
          error={form.errors.acceptTerms}
          onChange={form.handleChange}
        />
        <Button type="submit" size="lg" fullWidth loading={form.submitting}>
          {form.submitting ? 'Creating account...' : 'Register Account'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-500">
        Already have an account?{' '}
        <Link to={paths.login} className="font-semibold text-emerald-700 hover:underline">
          Login
        </Link>
      </p>
    </AuthLayout>
  )
}
