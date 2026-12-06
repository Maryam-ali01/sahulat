import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, MapPinned, Receipt, ShieldCheck, Star, Tag } from 'lucide-react'
import { Alert, Button, Card, CardHeader, Checkbox, Input, Select, Textarea } from '@/components/ui'
import { AddMoneyModal } from '@/components/dashboard/AddMoneyModal'
import { PaymentMethodPicker } from '@/components/dashboard/PaymentMethodPicker'
import { InfoRow, PriceBreakdown, Stepper } from '@/components/dashboard/Primitives'
import { SchedulePicker } from '@/components/dashboard/SchedulePicker'
import { useToast } from '@/components/dashboard/Toast'
import { URGENT_FEE, billTypes, educationLevels } from '@/data/mockData'
import {
  calcPricing,
  formatAddress,
  getProvidersForService,
  getServiceMode,
  providerPrice,
  validatePromo,
} from '@/lib/booking'
import { addDays, formatDate, toDateKey } from '@/lib/dates'
import { formatPKR } from '@/lib/format'
import { dashboardPaths } from '@/lib/paths'
import { cn } from '@/lib/cn'
import { useData } from '@/store/DataContext'
import { fetchService } from '@/hooks/useServiceCatalog'
import { isMockEnabled } from '@/services/authService'
import { api } from '@/services/api'

const NEW_ADDRESS = 'new'

export function BookingFlowPage() {
  const { serviceId } = useParams()
  const [service, setService] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    setLoadError('')
    fetchService(serviceId)
      .then((item) => {
        if (active) setService(item)
      })
      .catch((error) => {
        if (active) setLoadError(error.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [serviceId])

  if (loading) {
    return <Card className="mx-auto max-w-lg text-center text-sm text-ink-500">Loading service...</Card>
  }

  if (!service) {
    return (
      <div className="mx-auto max-w-lg">
        <Alert tone="error" title="Service not found">
          {loadError || 'This service does not exist or is no longer available.'}
        </Alert>
        <Button as={Link} to={dashboardPaths.services} className="mt-4">
          Browse services
        </Button>
      </div>
    )
  }

  return <BookingFlow key={service.id} service={service} />
}

function BookingFlow({ service }) {
  const navigate = useNavigate()
  const toast = useToast()
  const { data, actions } = useData()
  const mode = getServiceMode(service)
  const providers = useMemo(() => getProvidersForService(service), [service])
  const defaultAddress = data.addresses.find((item) => item.isDefault) || data.addresses[0]

  const steps =
    mode === 'bill'
      ? [
          { key: 'details', label: 'Bill details' },
          { key: 'payment', label: 'Payment' },
        ]
      : [
          { key: 'details', label: 'Details' },
          { key: 'provider', label: 'Provider' },
          { key: 'schedule', label: 'Schedule' },
          { key: 'payment', label: 'Payment' },
        ]

  const [stepIndex, setStepIndex] = useState(0)
  const [errors, setErrors] = useState({})
  const [form, setForm] = useState({
    addressId: defaultAddress?.id || NEW_ADDRESS,
    customAddress: '',
    area: service.areas?.[0] || '',
    notes: '',
    urgent: false,
    patientName: data.profile.name,
    studentName: '',
    subject: '',
    level: educationLevels[2].value,
    billerName: billTypes[0].value,
    payee: '',
    reference: '',
    amount: '',
  })

  useEffect(() => {
    if (isMockEnabled || !provider?.id) return undefined
    let active = true
    const from = toDateKey(new Date())
    const to = toDateKey(addDays(new Date(), 6))
    setAvailableSlots(null)
    setAvailabilityError('')
    api.get(`/providers/${encodeURIComponent(provider.id)}/availability?from=${from}&to=${to}`)
      .then((slots) => {
        if (active) setAvailableSlots(slots)
      })
      .catch((error) => {
        if (active) {
          setAvailableSlots([])
          setAvailabilityError(error.message)
        }
      })
    return () => {
      active = false
    }
  }, [provider?.id])
  const [providerId, setProviderId] = useState(providers[0]?.id || null)
  const [schedule, setSchedule] = useState({ date: '', time: '' })
  const [availableSlots, setAvailableSlots] = useState(null)
  const [availabilityError, setAvailabilityError] = useState('')
  const [promoInput, setPromoInput] = useState('')
  const [promoCode, setPromoCode] = useState('')
  const [promoMessage, setPromoMessage] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState('wallet')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [addMoney, setAddMoney] = useState(false)
  const [created, setCreated] = useState(null)

  const provider = providers.find((item) => item.id === providerId) || null
  const step = steps[stepIndex].key
  const needsAddress = mode === 'onsite'
  const isRent = service.id === 'rent-payments'

  const pricing = calcPricing({
    service,
    provider,
    urgent: form.urgent,
    billAmount: form.amount,
    promoCode,
  })

  function setField(name, value) {
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  function addressText() {
    if (form.addressId === NEW_ADDRESS) return form.customAddress.trim()

    return formatAddress(data.addresses.find((item) => item.id === form.addressId))
  }

  function validateStep() {
    const found = {}

    if (step === 'details') {
      if (needsAddress && form.addressId === NEW_ADDRESS && form.customAddress.trim().length < 8) {
        found.customAddress = 'Enter your full address'
      }

      if (service.category === 'home' && form.notes.trim().length < 5) {
        found.notes = 'Briefly describe what you need done'
      }

      if (service.category === 'health' && form.patientName.trim().length < 2) {
        found.patientName = 'Enter the patient name'
      }

      if (service.category === 'education') {
        if (form.studentName.trim().length < 2) found.studentName = 'Enter the student name'
        if (form.subject.trim().length < 2) found.subject = 'Enter the subject'
      }

      if (mode === 'bill') {
        if (isRent) {
          if (form.payee.trim().length < 3) found.payee = 'Enter the landlord or agency name'
        }

        if (form.reference.trim().length < 4) {
          found.reference = isRent ? 'Enter the property or agreement reference' : 'Enter a valid consumer number'
        }

        const amount = Number(form.amount)

        if (!Number.isFinite(amount) || amount < 100) found.amount = 'Enter an amount of PKR 100 or more'
        if (amount > 500000) found.amount = 'Maximum amount per payment is PKR 500,000'
      }
    }

    if (step === 'provider' && !provider) {
      found.provider = 'Choose a provider to continue'
    }

    if (step === 'schedule' && (!schedule.date || !schedule.time)) {
      found.schedule = 'Pick a date and a time slot'
    }

    setErrors(found)

    return Object.keys(found).length === 0
  }

  function next() {
    if (validateStep()) setStepIndex((current) => Math.min(current + 1, steps.length - 1))
  }

  function back() {
    setErrors({})
    setStepIndex((current) => Math.max(current - 1, 0))
  }

  function applyPromo() {
    const result = validatePromo(promoInput)

    if (!promoInput.trim()) {
      setPromoMessage({ tone: 'error', text: 'Enter a promo code first.' })
      return
    }

    if (result.valid) {
      setPromoCode(result.code)
      setPromoMessage({ tone: 'success', text: `${result.code} applied: ${result.label}.` })
    } else {
      setPromoCode('')
      setPromoMessage({ tone: 'error', text: 'That promo code is not valid.' })
    }
  }

  function removePromo() {
    setPromoCode('')
    setPromoInput('')
    setPromoMessage(null)
  }

  async function confirm() {
    setSubmitError(null)
    setSubmitting(true)
    const details = {
      address: needsAddress ? addressText() : null,
      area: form.area || service.areas?.[0] || '',
      notes: form.notes.trim(),
      urgent: needsAddress ? form.urgent : false,
    }

    if (service.category === 'health') details.patientName = form.patientName.trim()

    if (service.category === 'education') {
      details.studentName = form.studentName.trim()
      details.subject = form.subject.trim()
      details.level = form.level
    }

    if (mode === 'bill') {
      details.billerName = isRent ? form.payee.trim() : form.billerName
      details.reference = form.reference.trim()
      details.amount = Number(form.amount)
    }

    try {
      const result = await actions.createBooking({
        serviceId: service.id,
        service,
        provider,
        schedule: mode === 'bill' ? null : schedule,
        details,
        promoCode,
        paymentMethod,
        total: pricing.total,
      })
      setSubmitting(false)
      if (result.ok) {
        setCreated(result.booking)
        toast('Booking placed successfully.')
      } else if (result.booking) {
        setCreated(result.booking)
        setSubmitError(result)
      } else {
        setSubmitError(result)
      }
    } catch (error) {
      setSubmitError({ error: error.message })
    } finally {
      setSubmitting(false)
    }
  }

  if (created) {
    return (
      <div className="mx-auto max-w-xl">
        <Card padding="lg" className="text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </span>
          <h1 className="mt-4 text-heading-lg">{mode === 'bill' ? 'Payment submitted!' : 'Booking placed!'}</h1>
          <p className="mt-1 text-sm text-ink-500">
            Your booking <strong className="text-ink-900">{created.id}</strong> for {created.serviceTitle} is
            {created.payment.status === 'paid' ? ' paid and' : ''} on its way.
          </p>
          {submitError && <Alert tone="error" className="mt-4">{submitError.error}</Alert>}
          <dl className="mt-6 divide-y divide-surface-border rounded-2xl bg-surface-muted/60 px-4 text-left">
            {created.provider && <InfoRow label="Provider">{created.provider.name}</InfoRow>}
            {created.schedule && (
              <InfoRow label="When">
                {formatDate(created.schedule.date)} · {created.schedule.time}
              </InfoRow>
            )}
            <InfoRow label="Payment">{created.payment.method.label}</InfoRow>
            <InfoRow label="Total">{formatPKR(created.pricing.total)}</InfoRow>
          </dl>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button leftIcon={MapPinned} onClick={() => navigate(dashboardPaths.booking(created.id))}>
              Track booking
            </Button>
            {created.receiptId && (
              <Button variant="outline" leftIcon={Receipt} onClick={() => navigate(dashboardPaths.receipt(created.receiptId))}>
                View receipt
              </Button>
            )}
            <Button variant="ghost" onClick={() => navigate(dashboardPaths.bookings)}>
              My bookings
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  const addressOptions = [
    ...data.addresses.map((item) => ({ value: item.id, label: `${item.label} — ${item.line}` })),
    { value: NEW_ADDRESS, label: 'Use a different address' },
  ]

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <Link
          to={dashboardPaths.services}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-emerald-700"
        >
          <ArrowLeft className="h-4 w-4" /> Back to services
        </Link>
        <h1 className="mt-2 text-heading-lg sm:text-display-md">Book {service.title}</h1>
      </div>

      <Card padding="sm" className="sm:p-5">
        <Stepper steps={steps} current={stepIndex} />
      </Card>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card>
          {step === 'details' && (
            <div className="space-y-4">
              <CardHeader title={mode === 'bill' ? 'Bill details' : 'Booking details'} description="Tell us what you need." className="mb-0" />

              {service.category === 'health' && (
                <Input
                  label="Patient name"
                  value={form.patientName}
                  error={errors.patientName}
                  onChange={(event) => setField('patientName', event.target.value)}
                />
              )}

              {service.category === 'education' && (
                <>
                  <Input
                    label="Student name"
                    value={form.studentName}
                    error={errors.studentName}
                    onChange={(event) => setField('studentName', event.target.value)}
                  />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Subject"
                      placeholder="e.g. Mathematics"
                      value={form.subject}
                      error={errors.subject}
                      onChange={(event) => setField('subject', event.target.value)}
                    />
                    <Select
                      label="Level"
                      options={educationLevels}
                      value={form.level}
                      onChange={(event) => setField('level', event.target.value)}
                    />
                  </div>
                </>
              )}

              {needsAddress && (
                <>
                  {service.areas?.length > 1 && (
                    <Select
                      label="Service area"
                      options={service.areas.map((area) => ({ value: area, label: area }))}
                      value={form.area || service.areas[0]}
                      onChange={(event) => setField('area', event.target.value)}
                    />
                  )}
                  <Select
                    label="Service address"
                    options={addressOptions}
                    value={form.addressId}
                    onChange={(event) => setField('addressId', event.target.value)}
                  />
                  {form.addressId === NEW_ADDRESS && (
                    <Input
                      label="Full address"
                      placeholder="House, street, area"
                      value={form.customAddress}
                      error={errors.customAddress}
                      onChange={(event) => setField('customAddress', event.target.value)}
                    />
                  )}
                </>
              )}

              {mode === 'online' && (
                <Alert tone="info">This is an online service. A meeting link will be shared once your provider confirms.</Alert>
              )}

              {mode === 'bill' ? (
                <>
                  {isRent ? (
                    <Input
                      label="Landlord / agency name"
                      value={form.payee}
                      error={errors.payee}
                      onChange={(event) => setField('payee', event.target.value)}
                    />
                  ) : (
                    <Select
                      label="Biller"
                      options={billTypes}
                      value={form.billerName}
                      onChange={(event) => setField('billerName', event.target.value)}
                    />
                  )}
                  <Input
                    label={isRent ? 'Property / agreement reference' : 'Consumer number'}
                    value={form.reference}
                    error={errors.reference}
                    onChange={(event) => setField('reference', event.target.value)}
                  />
                  <Input
                    label="Amount (PKR)"
                    type="number"
                    inputMode="numeric"
                    min={100}
                    value={form.amount}
                    error={errors.amount}
                    hint={`A service fee of ${formatPKR(service.price)} applies.`}
                    onChange={(event) => setField('amount', event.target.value)}
                  />
                </>
              ) : (
                <Textarea
                  label={service.category === 'home' ? 'Describe the job' : 'Notes for your provider (optional)'}
                  rows={3}
                  placeholder={service.category === 'health' ? 'Symptoms or reason for visit' : 'Anything the provider should know'}
                  value={form.notes}
                  error={errors.notes}
                  onChange={(event) => setField('notes', event.target.value)}
                />
              )}

              {mode === 'onsite' && (
                <div className="rounded-xl border border-surface-border bg-surface-muted/60 p-3.5">
                  <Checkbox
                    label={`Urgent booking: prioritise my request (+ ${formatPKR(URGENT_FEE)})`}
                    checked={form.urgent}
                    onChange={(event) => setField('urgent', event.target.checked)}
                  />
                </div>
              )}
            </div>
          )}

          {step === 'provider' && (
            <div className="space-y-4">
              <CardHeader title="Choose a provider" description="All providers are verified by Sahulat." className="mb-0" />
              <div role="radiogroup" className="space-y-3">
                {providers.map((item) => {
                  const selected = item.id === providerId

                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => {
                        setProviderId(item.id)
                        setErrors({})
                      }}
                      className={cn(
                        'flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all',
                        selected
                          ? 'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-100'
                          : 'border-surface-border bg-white hover:border-emerald-300',
                      )}
                    >
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-display font-bold text-emerald-800">
                        {item.name.replace(/^(Dr\.|Sir|Miss)\s/, '').slice(0, 1)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-sm font-bold text-ink-900">{item.name}</span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                            <ShieldCheck className="h-3 w-3" /> Verified
                          </span>
                        </span>
                        <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-ink-500">
                          <span className="inline-flex items-center gap-1">
                            <Star className="h-3.5 w-3.5 fill-gold-400 text-gold-400" />
                            {item.rating}
                          </span>
                          <span>{item.jobs} jobs</span>
                          <span>{item.experience} yrs experience</span>
                        </span>
                        <span className="mt-1 inline-block text-[11px] font-semibold text-emerald-700">{item.tag}</span>
                      </span>
                      <span className="text-right">
                        <span className="block font-display text-base font-bold text-emerald-700">
                          {formatPKR(providerPrice(service, item))}
                        </span>
                        <span className="text-[11px] text-ink-400">starting</span>
                      </span>
                    </button>
                  )
                })}
              </div>
              {errors.provider && <p className="text-xs font-medium text-red-600">{errors.provider}</p>}
            </div>
          )}

          {step === 'schedule' && (
            <div className="space-y-4">
              <CardHeader title="Pick a date and time" description="Choose a slot that works for you." className="mb-0" />
              <SchedulePicker
                value={schedule}
                onChange={(value) => {
                  setSchedule(value)
                  setErrors({})
                }}
                seed={provider?.id || service.id}
                availableSlots={isMockEnabled ? undefined : (availableSlots || [])}
              />
              {availabilityError && <p role="alert" className="text-xs font-medium text-red-600">{availabilityError}</p>}
              {!isMockEnabled && availableSlots?.length === 0 && !availabilityError && (
                <p className="text-xs text-ink-500">This provider has no open slots during the next 7 days.</p>
              )}
              {errors.schedule && <p className="text-xs font-medium text-red-600">{errors.schedule}</p>}
            </div>
          )}

          {step === 'payment' && (
            <div className="space-y-5">
              <CardHeader title="Review & pay" description="Choose how you would like to pay." className="mb-0" />

              {mode !== 'bill' && isMockEnabled && (
                <div>
                  <label htmlFor="promo" className="mb-1.5 block text-sm font-medium text-ink-700">
                    Promo code
                  </label>
                  <div className="flex gap-2">
                    <Input
                      id="promo"
                      icon={Tag}
                      placeholder="Try SAHULAT10 or WELCOME200"
                      value={promoInput}
                      onChange={(event) => setPromoInput(event.target.value)}
                      disabled={Boolean(promoCode)}
                    />
                    {promoCode ? (
                      <Button variant="outline" onClick={removePromo}>
                        Remove
                      </Button>
                    ) : (
                      <Button variant="secondary" onClick={applyPromo}>
                        Apply
                      </Button>
                    )}
                  </div>
                  {promoMessage && (
                    <p className={cn('mt-1.5 text-xs font-medium', promoMessage.tone === 'success' ? 'text-emerald-700' : 'text-red-600')}>
                      {promoMessage.text}
                    </p>
                  )}
                </div>
              )}

              <div>
                <p className="mb-2 text-sm font-medium text-ink-700">Payment method</p>
                <PaymentMethodPicker
                  value={paymentMethod}
                  onChange={(value) => {
                    setPaymentMethod(value)
                    setSubmitError(null)
                  }}
                  methods={data.paymentMethods}
                  balance={data.wallet.balance}
                  total={pricing.total}
                  allowCash={mode !== 'bill'}
                />
                {paymentMethod === 'cash' && (
                  <p className="mt-2 text-xs text-ink-500">
                    You will pay {formatPKR(pricing.total)} once the job is done. You can also pay online from My Bookings.
                  </p>
                )}
              </div>

              {submitError && (
                <Alert tone="error">
                  {submitError.error}
                  {submitError.code === 'INSUFFICIENT' && (
                    <button type="button" onClick={() => setAddMoney(true)} className="ml-1 font-semibold underline">
                      Add money
                    </button>
                  )}
                </Alert>
              )}
            </div>
          )}

          <div className="mt-6 flex items-center justify-between gap-3 border-t border-surface-border pt-5">
            <Button variant="ghost" leftIcon={ArrowLeft} onClick={back} disabled={stepIndex === 0}>
              Back
            </Button>
            {stepIndex < steps.length - 1 ? (
              <Button rightIcon={ArrowRight} onClick={next}>
                Continue
              </Button>
            ) : (
              <Button loading={submitting} onClick={confirm}>
                {submitting
                  ? 'Processing...'
                  : paymentMethod === 'cash'
                    ? 'Confirm booking'
                    : `Confirm & pay ${formatPKR(pricing.total)}`}
              </Button>
            )}
          </div>
        </Card>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Card padding="none" className="overflow-hidden">
            <img src={service.image} alt="" className="h-36 w-full object-cover" />
            <div className="p-5">
              <h2 className="font-display text-base font-bold">{service.title}</h2>
              <p className="text-sm text-ink-500">{service.description}</p>
              <dl className="mt-3 divide-y divide-surface-border border-t border-surface-border">
                {provider && <InfoRow label="Provider">{provider.name}</InfoRow>}
                {schedule.date && schedule.time && (
                  <InfoRow label="When">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-ink-400" />
                      {formatDate(schedule.date, { day: 'numeric', month: 'short' })} · {schedule.time}
                    </span>
                  </InfoRow>
                )}
              </dl>
              <div className="mt-3 border-t border-surface-border pt-3">
                <PriceBreakdown pricing={pricing} />
              </div>
            </div>
          </Card>
        </aside>
      </div>

      <AddMoneyModal
        open={addMoney}
        onClose={() => {
          setAddMoney(false)
          setSubmitError(null)
        }}
      />
    </div>
  )
}
