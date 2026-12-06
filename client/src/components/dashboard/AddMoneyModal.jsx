import { useEffect, useState } from 'react'
import { Alert, Button, Input, Select } from '@/components/ui'
import { MAX_TOPUP, MIN_TOPUP, topUpPresets } from '@/data/mockData'
import { formatPKR } from '@/lib/format'
import { cn } from '@/lib/cn'
import { useData } from '@/store/DataContext'
import { Modal } from './Modal'
import { useToast } from './Toast'

export function AddMoneyModal({ open, onClose }) {
  const { data, actions } = useData()
  const toast = useToast()
  const defaultMethod = data.paymentMethods.find((method) => method.isDefault)?.id || 'bank'
  const [amount, setAmount] = useState('1000')
  const [methodKey, setMethodKey] = useState(defaultMethod)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) {
      setAmount('1000')
      setMethodKey(defaultMethod)
      setError('')
      setLoading(false)
    }
  }, [open, defaultMethod])

  const options = [
    ...data.paymentMethods.map((method) => ({
      value: method.id,
      label: `${method.label} ${method.detail}`,
    })),
    { value: 'bank', label: 'Bank transfer' },
  ]

  async function handleSubmit(event) {
    event.preventDefault()
    const value = Number(amount)

    if (!Number.isFinite(value) || value < MIN_TOPUP || value > MAX_TOPUP) {
      setError(`Enter an amount between ${formatPKR(MIN_TOPUP)} and ${formatPKR(MAX_TOPUP)}.`)
      return
    }

    setLoading(true)
    try {
      const result = await actions.topUpWallet({ amount: value, methodKey })
      setLoading(false)
      if (result.ok) {
        toast(`${formatPKR(value)} added to your wallet.`)
        onClose()
      } else {
        setError(result.error)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add money"
      description={`Current balance: ${formatPKR(data.wallet.balance)}`}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="add-money-form" loading={loading}>
            {loading ? 'Processing...' : 'Add money'}
          </Button>
        </>
      }
    >
      <form id="add-money-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-4 gap-2">
          {topUpPresets.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setAmount(String(preset))
                setError('')
              }}
              className={cn(
                'rounded-xl border px-2 py-2.5 text-sm font-semibold transition-all',
                Number(amount) === preset
                  ? 'border-emerald-700 bg-emerald-700 text-white'
                  : 'border-surface-border bg-white text-ink-700 hover:border-emerald-300',
              )}
            >
              {preset.toLocaleString('en-US')}
            </button>
          ))}
        </div>
        <Input
          label="Amount (PKR)"
          type="number"
          inputMode="numeric"
          min={MIN_TOPUP}
          max={MAX_TOPUP}
          value={amount}
          onChange={(event) => {
            setAmount(event.target.value)
            setError('')
          }}
        />
        <Select
          label="Pay with"
          options={options}
          value={methodKey}
          onChange={(event) => setMethodKey(event.target.value)}
        />
        {error && <Alert tone="error">{error}</Alert>}
      </form>
    </Modal>
  )
}
