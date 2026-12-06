import { useState } from 'react'
import { MessageSquareReply } from 'lucide-react'
import { Avatar, Button, Card, PillTabs, Textarea } from '@/components/ui'
import { PageHeader, StarRating } from '@/components/dashboard/Primitives'
import { useToast } from '@/components/dashboard/Toast'
import { timeAgo } from '@/lib/dates'
import { useProvider } from '@/store/ProviderContext'

function ReviewItem({ review }) {
  const { actions } = useProvider()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [text, setText] = useState(review.reply)

  return (
    <Card padding="sm" className="sm:p-5">
      <div className="flex items-start gap-3">
        <Avatar name={review.customer} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-ink-900">{review.customer}</p>
            <span className="text-xs text-ink-400">{timeAgo(review.at)}</span>
          </div>
          <div className="mt-1 flex items-center gap-2">
            <StarRating value={review.rating} size="h-4 w-4" />
            <span className="text-xs text-ink-500">{review.service}</span>
          </div>
          <p className="mt-2 text-sm text-ink-700">{review.comment}</p>

          {review.reply && !open && (
            <div className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">
              <p className="mb-0.5 text-xs font-semibold text-emerald-700">Your reply</p>
              {review.reply}
            </div>
          )}
          {open ? (
            <div className="mt-3 space-y-2">
              <Textarea aria-label="Reply" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="Thank the customer or address their feedback" />
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
                <Button size="sm" disabled={!text.trim()} onClick={() => { actions.replyToReview(review.id, text.trim()); setOpen(false); toast('Reply posted.') }}>Post reply</Button>
              </div>
            </div>
          ) : (
            <Button size="sm" variant="ghost" className="mt-2 -ml-3" leftIcon={MessageSquareReply} onClick={() => setOpen(true)}>
              {review.reply ? 'Edit reply' : 'Reply'}
            </Button>
          )}
        </div>
      </div>
    </Card>
  )
}

export function ProviderReviewsPage() {
  const { data, avgRating } = useProvider()
  const [filter, setFilter] = useState('all')
  const counts = [5, 4, 3, 2, 1].map((n) => ({ n, c: data.reviews.filter((r) => r.rating === n).length }))
  const tabs = [{ value: 'all', label: `All (${data.reviews.length})` }, ...counts.filter((x) => x.c).map((x) => ({ value: String(x.n), label: `${x.n} star (${x.c})` })), { value: 'unanswered', label: 'Needs reply' }]
  const visible = data.reviews.filter((r) => (filter === 'all' ? true : filter === 'unanswered' ? !r.reply : r.rating === Number(filter)))

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title="Reviews" description="What customers say about your work." />
      <Card className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <div className="text-center sm:px-6">
          <p className="font-display text-5xl font-extrabold">{avgRating.toFixed(1)}</p>
          <div className="mt-1 flex justify-center"><StarRating value={Math.round(avgRating)} /></div>
          <p className="mt-1 text-xs text-ink-500">{data.reviews.length} reviews</p>
        </div>
        <div className="flex-1 space-y-1.5">
          {counts.map(({ n, c }) => (
            <div key={n} className="flex items-center gap-3 text-xs text-ink-500">
              <span className="w-8">{n} star</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-muted"><div className="h-full rounded-full bg-gold-400" style={{ width: `${(c / data.reviews.length) * 100}%` }} /></div>
              <span className="w-4 text-right">{c}</span>
            </div>
          ))}
        </div>
      </Card>
      <PillTabs items={tabs} value={filter} onChange={setFilter} />
      <div className="space-y-3">{visible.map((r) => <ReviewItem key={r.id} review={r} />)}</div>
    </div>
  )
}
