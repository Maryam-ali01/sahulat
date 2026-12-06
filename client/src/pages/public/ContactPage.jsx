import { useState } from 'react'
import { Mail, Phone, MapPin, Clock, User, Send } from 'lucide-react'
import { Alert, Button, Card, Input, SectionHeading, Select, Textarea } from '@/components/ui'
import { PageHero, FaqList } from '@/components/sections'
import { faqs } from '@/data/services'
import { useForm } from '@/hooks/useForm'
import { images } from '@/lib/images'
import { isEmail, isFilled, isPakistaniPhone } from '@/lib/validators'
import { sendContactMessage } from '@/services/contactService'

const subjects = [
  { value: '', label: 'Select a subject' },
  { value: 'booking', label: 'Booking help' },
  { value: 'payment', label: 'Payments & wallet' },
  { value: 'provider', label: 'Becoming a provider' },
  { value: 'feedback', label: 'Feedback' },
  { value: 'other', label: 'Something else' },
]

const contactInfo = [
  {
    icon: Mail,
    title: 'Email us',
    lines: ['support@sahulat.pk'],
  },
  {
    icon: Phone,
    title: 'Call us',
    lines: ['+92 300 1234567'],
  },
  {
    icon: MapPin,
    title: 'Visit us',
    lines: ['Karachi, Pakistan'],
  },
  {
    icon: Clock,
    title: 'Support hours',
    lines: ['Mon - Sat, 9:00 AM - 9:00 PM'],
  },
]

const initialValues = {
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
}

function validate(values) {
  const errors = {}

  if (!isFilled(values.name)) {
    errors.name = 'Please enter your name'
  }

  if (!isEmail(values.email)) {
    errors.email = 'Enter a valid email address'
  }

  if (values.phone && !isPakistaniPhone(values.phone)) {
    errors.phone = 'Enter a valid Pakistani phone number, e.g. 0300-1234567'
  }

  if (!values.subject) {
    errors.subject = 'Please choose a subject'
  }

  if (values.message.trim().length < 10) {
    errors.message = 'Message should be at least 10 characters'
  }

  return errors
}

export function ContactPage() {
  const [status, setStatus] = useState(null)

  const form = useForm({
    initialValues,
    validate,
    onSubmit: async (values) => {
      setStatus(null)

      try {
        await sendContactMessage(values)
        setStatus({ tone: 'success', message: 'Thanks for reaching out. We will reply within 24 hours.' })
        form.reset()
      } catch (error) {
        setStatus({ tone: 'error', message: error.message })
      }
    },
  })

  return (
    <>
      <PageHero
        title="Contact us"
        description="Questions, feedback or need a hand? Our team is happy to help."
      />

      <section className="section-padding bg-surface-muted">
        <div className="container grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="space-y-4">
            {contactInfo.map((item) => {
              const Icon = item.icon

              return (
                <Card key={item.title} padding="sm" className="flex items-center gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <Icon className="h-6 w-6" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-ink-900">{item.title}</p>
                    {item.lines.map((line) => (
                      <p key={line} className="text-sm text-ink-500">
                        {line}
                      </p>
                    ))}
                  </div>
                </Card>
              )
            })}
            <div className="hidden overflow-hidden rounded-2xl lg:block">
              <img
                src={images.supportAgent}
                alt="Sahulat support agent"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>

          <Card padding="lg">
            <h2 className="text-heading-lg">Send us a message</h2>
            <p className="mt-1 text-sm text-ink-500">We usually reply within 24 hours.</p>

            {status && (
              <Alert tone={status.tone} className="mt-5">
                {status.message}
              </Alert>
            )}

            <form onSubmit={form.handleSubmit} noValidate className="mt-6 grid gap-5 sm:grid-cols-2">
              <Input
                label="Full Name"
                name="name"
                icon={User}
                autoComplete="name"
                placeholder="Your name"
                value={form.values.name}
                error={form.errors.name}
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
                label="Phone Number (optional)"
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
              <Select
                label="Subject"
                name="subject"
                options={subjects}
                value={form.values.subject}
                error={form.errors.subject}
                onChange={form.handleChange}
                onBlur={form.handleBlur}
              />
              <Textarea
                className="sm:col-span-2"
                label="Message"
                name="message"
                rows={5}
                placeholder="How can we help?"
                value={form.values.message}
                error={form.errors.message}
                onChange={form.handleChange}
                onBlur={form.handleBlur}
              />
              <div className="sm:col-span-2">
                <Button type="submit" size="lg" loading={form.submitting} rightIcon={Send}>
                  {form.submitting ? 'Sending...' : 'Send Message'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </section>

      <section className="section-padding bg-white">
        <div className="container max-w-3xl">
          <SectionHeading
            eyebrow="FAQ"
            title="Frequently asked questions"
            description="Quick answers to common questions."
          />
          <div className="mt-10">
            <FaqList items={faqs} />
          </div>
        </div>
      </section>
    </>
  )
}
