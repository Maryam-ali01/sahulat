import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock, Mail, MapPin, Pencil, Phone, Plus, RotateCcw, Trash2, User } from 'lucide-react'
import { Alert, Avatar, Badge, Button, Card, CardHeader, Input, PillTabs, Select } from '@/components/ui'
import { Modal } from '@/components/dashboard/Modal'
import { PageHeader, Toggle } from '@/components/dashboard/Primitives'
import { useToast } from '@/components/dashboard/Toast'
import { useAuth } from '@/context/AuthContext'
import { cities } from '@/data/mockData'
import { useForm } from '@/hooks/useForm'
import { formatDate } from '@/lib/dates'
import { isEmail, isPakistaniPhone, isStrongPassword } from '@/lib/validators'
import { useData } from '@/store/DataContext'

const tabs = [
  { value: 'personal', label: 'Personal' },
  { value: 'addresses', label: 'Addresses' },
  { value: 'security', label: 'Security' },
  { value: 'preferences', label: 'Preferences' },
]

const cityOptions = cities.map((city) => ({ value: city, label: city }))

function PersonalInfo() {
  const { data, actions } = useData()
  const toast = useToast()
  const { profile } = data

  const form = useForm({
    initialValues: { name: profile.name, email: profile.email, phone: profile.phone, city: profile.city },
    validate(values) {
      const errors = {}

      if (values.name.trim().length < 2) errors.name = 'Enter your full name'
      if (!isEmail(values.email)) errors.email = 'Enter a valid email address'
      if (!isPakistaniPhone(values.phone)) errors.phone = 'Enter a valid mobile number, e.g. 0300-1234567'

      return errors
    },
    onSubmit(values) {
      actions.updateProfile({
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        city: values.city,
      })
      toast('Profile updated.')
    },
  })

  return (
    <Card>
      <CardHeader title="Personal information" description="Keep your details up to date for faster bookings." />
      <form onSubmit={form.handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
        <Input label="Full name" name="name" icon={User} value={form.values.name} error={form.errors.name} onChange={form.handleChange} onBlur={form.handleBlur} />
        <Input label="Email address" name="email" type="email" icon={Mail} value={form.values.email} error={form.errors.email} onChange={form.handleChange} onBlur={form.handleBlur} />
        <Input label="Phone number" name="phone" icon={Phone} value={form.values.phone} error={form.errors.phone} onChange={form.handleChange} onBlur={form.handleBlur} />
        <Select label="City" name="city" options={cityOptions} value={form.values.city} onChange={form.handleChange} />
        <div className="sm:col-span-2">
          <Button type="submit" loading={form.submitting}>
            Save changes
          </Button>
        </div>
      </form>
    </Card>
  )
}

function AddressModal({ address, open, onClose }) {
  const { actions } = useData()
  const toast = useToast()
  const [values, setValues] = useState({
    label: address?.label || '',
    line: address?.line || '',
    city: address?.city || cities[0],
  })
  const [errors, setErrors] = useState({})

  function handleSubmit(event) {
    event.preventDefault()
    const found = {}

    if (values.label.trim().length < 2) found.label = 'Give this address a label, e.g. Home'
    if (values.line.trim().length < 8) found.line = 'Enter the full street address'

    setErrors(found)

    if (Object.keys(found).length > 0) return

    actions.saveAddress({ ...(address ? { id: address.id } : {}), label: values.label.trim(), line: values.line.trim(), city: values.city })
    toast(address ? 'Address updated.' : 'Address added.')
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={address ? 'Edit address' : 'Add address'}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="address-form">
            Save address
          </Button>
        </>
      }
    >
      <form id="address-form" onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input label="Label" placeholder="Home, Office..." value={values.label} error={errors.label} onChange={(event) => setValues({ ...values, label: event.target.value })} />
        <Input label="Street address" placeholder="House, street, area" value={values.line} error={errors.line} onChange={(event) => setValues({ ...values, line: event.target.value })} />
        <Select label="City" options={cityOptions} value={values.city} onChange={(event) => setValues({ ...values, city: event.target.value })} />
      </form>
    </Modal>
  )
}

function Addresses() {
  const { data, actions } = useData()
  const toast = useToast()
  const [editing, setEditing] = useState(null)

  return (
    <Card>
      <CardHeader
        title="Saved addresses"
        description="Choose from these when booking a service."
        action={
          <Button size="sm" leftIcon={Plus} onClick={() => setEditing({})}>
            Add address
          </Button>
        }
      />
      {data.addresses.length === 0 ? (
        <p className="rounded-xl bg-surface-muted p-4 text-sm text-ink-500">No saved addresses yet.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {data.addresses.map((address) => (
            <li key={address.id} className="rounded-xl border border-surface-border p-4">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <MapPin className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                    {address.label}
                    {address.isDefault && <Badge tone="green">Default</Badge>}
                  </p>
                  <p className="text-sm text-ink-500">
                    {address.line}, {address.city}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {!address.isDefault && (
                  <Button size="sm" variant="secondary" onClick={() => actions.setDefaultAddress(address.id)}>
                    Make default
                  </Button>
                )}
                <Button size="sm" variant="ghost" leftIcon={Pencil} onClick={() => setEditing(address)}>
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  leftIcon={Trash2}
                  className="text-red-600 hover:bg-red-50 hover:text-red-700"
                  onClick={() => {
                    actions.removeAddress(address.id)
                    toast('Address removed.', 'info')
                  }}
                >
                  Remove
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing && <AddressModal address={editing.id ? editing : null} open onClose={() => setEditing(null)} />}
    </Card>
  )
}

function Security() {
  const toast = useToast()
  const form = useForm({
    initialValues: { current: '', next: '', confirm: '' },
    validate(values) {
      const errors = {}

      if (values.current.length < 6) errors.current = 'Enter your current password'
      if (!isStrongPassword(values.next)) errors.next = 'Use 8+ characters with letters and numbers'
      if (values.next && values.next === values.current) errors.next = 'Choose a password you have not used before'
      if (values.confirm !== values.next) errors.confirm = 'Passwords do not match'

      return errors
    },
    async onSubmit() {
      await new Promise((resolve) => setTimeout(resolve, 700))
      form.reset()
      toast('Password updated.')
    },
  })

  return (
    <Card>
      <CardHeader title="Change password" description="Use a strong password you do not use anywhere else." />
      <form onSubmit={form.handleSubmit} noValidate className="max-w-md space-y-4">
        <Input label="Current password" name="current" type="password" icon={Lock} autoComplete="current-password" value={form.values.current} error={form.errors.current} onChange={form.handleChange} />
        <Input label="New password" name="next" type="password" icon={Lock} autoComplete="new-password" value={form.values.next} error={form.errors.next} onChange={form.handleChange} />
        <Input label="Confirm new password" name="confirm" type="password" icon={Lock} autoComplete="new-password" value={form.values.confirm} error={form.errors.confirm} onChange={form.handleChange} />
        <Button type="submit" loading={form.submitting}>
          Update password
        </Button>
      </form>
    </Card>
  )
}

const preferenceItems = [
  ['bookingUpdates', 'Booking updates', 'Status changes, reminders and provider messages'],
  ['paymentAlerts', 'Payment alerts', 'Receipts, refunds and wallet activity'],
  ['promotions', 'Offers & promotions', 'Discounts and new services'],
  ['emailNotifications', 'Email notifications', 'Receive updates by email'],
  ['smsNotifications', 'SMS notifications', 'Receive updates by text message'],
]

function Preferences() {
  const { data, actions } = useData()
  const toast = useToast()
  const [confirmReset, setConfirmReset] = useState(false)
  const preferences = data.profile.preferences

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title="Notification preferences" description="Choose what you want to hear about." />
        <div className="divide-y divide-surface-border">
          {preferenceItems.map(([key, label, description]) => (
            <Toggle
              key={key}
              label={label}
              description={description}
              checked={Boolean(preferences[key])}
              onChange={(value) => actions.updatePreferences({ [key]: value })}
            />
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader title="Demo data" description="Everything in this dashboard is stored in your browser." />
        {confirmReset ? (
          <Alert tone="error" title="Reset all demo data?">
            Bookings, wallet, receipts and notifications will go back to their starting state.
          </Alert>
        ) : null}
        <div className="mt-3 flex flex-wrap gap-2">
          {confirmReset ? (
            <>
              <Button
                variant="dangerSolid"
                size="sm"
                onClick={() => {
                  actions.resetData()
                  setConfirmReset(false)
                  toast('Demo data reset.', 'info')
                }}
              >
                Yes, reset
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setConfirmReset(false)}>
                Keep my data
              </Button>
            </>
          ) : (
            <Button variant="danger" size="sm" leftIcon={RotateCcw} onClick={() => setConfirmReset(true)}>
              Reset demo data
            </Button>
          )}
        </div>
      </Card>
    </div>
  )
}

export function ProfilePage() {
  const { data } = useData()
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState('personal')
  const { profile } = data

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title="Profile" description="Manage your account details and preferences." />

      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <Avatar name={profile.name} src={profile.avatar} size="xl" />
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-xl font-bold">{profile.name}</h2>
            <p className="text-sm text-ink-500">
              {profile.email} · {profile.city}
            </p>
            <p className="mt-1 text-xs text-ink-400">Member since {formatDate(profile.joinedAt)}</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              logout()
              navigate('/')
            }}
          >
            Logout
          </Button>
        </div>
      </Card>

      <PillTabs items={tabs} value={tab} onChange={setTab} />

      {tab === 'personal' && <PersonalInfo key={`${profile.name}-${profile.email}-${profile.phone}-${profile.city}`} />}
      {tab === 'addresses' && <Addresses />}
      {tab === 'security' && <Security />}
      {tab === 'preferences' && <Preferences />}
    </div>
  )
}
