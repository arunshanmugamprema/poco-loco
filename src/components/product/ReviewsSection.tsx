'use client'
// src/components/product/ReviewsSection.tsx
import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { motion, AnimatePresence } from 'framer-motion'
import { Star, ThumbsUp } from 'lucide-react'
import toast from 'react-hot-toast'
import { formatDate } from '@/lib/utils'
import type { Review } from '@/types'

type Props = {
  productId: string
  reviews:   Review[]
  avgRating: number
}

function StarRow({ rating, interactive = false, onSet }: {
  rating: number; interactive?: boolean; onSet?: (r: number) => void
}) {
  const [hover, setHover] = useState(0)
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <button key={s} type="button"
          disabled={!interactive}
          onClick={() => onSet?.(s)}
          onMouseEnter={() => interactive && setHover(s)}
          onMouseLeave={() => interactive && setHover(0)}
          className={interactive ? 'cursor-pointer' : 'cursor-default'}
        >
          <Star size={interactive ? 20 : 14}
            className={s <= (hover || rating)
              ? 'fill-amber-400 text-amber-400'
              : 'text-brand-200 dark:text-brand-700'} />
        </button>
      ))}
    </div>
  )
}

// Rating bar (e.g. "5★ ████░ 42%")
function RatingBar({ star, count, total }: { star: number; count: number; total: number }) {
  const pct = total > 0 ? (count / total) * 100 : 0
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="w-3 text-brand-500">{star}</span>
      <Star size={11} className="fill-amber-400 text-amber-400 flex-shrink-0" />
      <div className="flex-1 h-1.5 bg-brand-100 dark:bg-brand-800 overflow-hidden rounded-full">
        <motion.div className="h-full bg-amber-400 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, delay: 0.2 }}
        />
      </div>
      <span className="w-8 text-xs text-brand-400 text-right">{count}</span>
    </div>
  )
}

export default function ReviewsSection({ productId, reviews, avgRating }: Props) {
  const { data: session } = useSession()
  const [showForm, setShowForm] = useState(false)
  const [newRating, setNewRating] = useState(0)
  const [title, setTitle] = useState('')
  const [body,  setBody]  = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [localReviews, setLocalReviews] = useState(reviews)

  // Rating distribution
  const dist = [5, 4, 3, 2, 1].map(s => ({
    star:  s,
    count: localReviews.filter(r => r.rating === s).length,
  }))

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (newRating === 0) { toast.error('Please select a rating'); return }
    if (!body.trim())    { toast.error('Please write a review');   return }
    setSubmitting(true)

    try {
      const res = await fetch('/api/reviews', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ productId, rating: newRating, title, body }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)

      setLocalReviews(prev => [data.review, ...prev])
      setShowForm(false)
      setNewRating(0)
      setTitle('')
      setBody('')
      toast.success('Review submitted!')
    } catch (err: any) {
      toast.error(err.message ?? 'Failed to submit review')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="border-t border-black/10 dark:border-white/10 pt-16 pb-10">
      <div className="grid md:grid-cols-[280px_1fr] gap-12">

        {/* Left: summary */}
        <div>
          <h2 className="font-display text-2xl mb-6">Reviews</h2>

          {localReviews.length > 0 ? (
            <>
              <div className="flex items-end gap-3 mb-5">
                <span className="font-display text-5xl">{avgRating.toFixed(1)}</span>
                <div>
                  <StarRow rating={Math.round(avgRating)} />
                  <p className="text-xs text-brand-400 mt-1">{localReviews.length} reviews</p>
                </div>
              </div>
              <div className="space-y-2 mb-8">
                {dist.map(d => (
                  <RatingBar key={d.star} star={d.star} count={d.count} total={localReviews.length} />
                ))}
              </div>
            </>
          ) : (
            <div className="mb-8">
              <p className="text-brand-400 text-sm mb-2">No reviews yet.</p>
              <p className="text-brand-400 text-sm">Be the first to share your thoughts.</p>
            </div>
          )}

          {session ? (
            <button onClick={() => setShowForm(f => !f)} className="btn-outline text-sm">
              {showForm ? 'Cancel' : 'Write a Review'}
            </button>
          ) : (
            <a href="/login" className="btn-outline text-sm">Sign in to Review</a>
          )}
        </div>

        {/* Right: review list + form */}
        <div className="space-y-8">

          {/* Write review form */}
          <AnimatePresence>
            {showForm && (
              <motion.form
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                onSubmit={handleSubmit}
                className="border border-black/10 dark:border-white/10 p-6 space-y-4"
              >
                <h3 className="font-medium">Your Review</h3>
                <div>
                  <label className="label mb-2">Rating</label>
                  <StarRow rating={newRating} interactive onSet={setNewRating} />
                </div>
                <div>
                  <label className="label">Title (optional)</label>
                  <input value={title} onChange={e => setTitle(e.target.value)}
                    className="input" placeholder="Summarize your experience" />
                </div>
                <div>
                  <label className="label">Review</label>
                  <textarea value={body} onChange={e => setBody(e.target.value)} rows={4}
                    className="input resize-none" placeholder="What did you think?" />
                </div>
                <button type="submit" disabled={submitting} className="btn-primary">
                  {submitting ? 'Submitting…' : 'Submit Review'}
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Reviews list */}
          {localReviews.map(review => (
            <motion.div key={review.id}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="border-b border-black/10 dark:border-white/10 pb-8 last:border-0"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-brand-200 dark:bg-brand-700 flex items-center
                                  justify-center text-xs font-semibold text-brand-700 dark:text-brand-300">
                    {review.user.name?.[0]?.toUpperCase() ?? '?'}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{review.user.name ?? 'Anonymous'}</p>
                    {review.verified && (
                      <p className="text-[10px] text-green-600 flex items-center gap-1">
                        <ThumbsUp size={9} /> Verified purchase
                      </p>
                    )}
                  </div>
                </div>
                <p className="text-xs text-brand-400">{formatDate(review.createdAt)}</p>
              </div>

              <StarRow rating={review.rating} />
              {review.title && <p className="font-medium text-sm mt-2">{review.title}</p>}
              <p className="text-sm text-brand-600 dark:text-brand-400 mt-1.5 leading-relaxed">
                {review.body}
              </p>
            </motion.div>
          ))}

          {localReviews.length === 0 && !showForm && (
            <p className="text-brand-400 text-sm py-8 text-center">
              No reviews yet — yours could be first!
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
