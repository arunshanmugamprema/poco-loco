'use client'
// src/components/home/NewsletterSection.tsx
import { useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { ArrowRight } from 'lucide-react'

export default function NewsletterSection() {
  const [email, setEmail]       = useState('')
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email) return
    // In production: call /api/newsletter or Resend audience
    setSubmitted(true)
    toast.success('You\'re on the list!')
  }

  return (
    <section className="section container-wide">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="border border-black/10 dark:border-white/10 p-10 md:p-16 text-center max-w-2xl mx-auto"
      >
        <p className="text-xs tracking-widest uppercase text-brand-400 mb-4">Stay Close</p>
        <h2 className="font-display text-4xl mb-4">First access.<br />No noise.</h2>
        <p className="text-brand-500 text-sm mb-8 max-w-sm mx-auto">
          New drops, restocks, and member-only offers. One email a week. Unsubscribe any time.
        </p>

        {submitted ? (
          <p className="text-green-600 font-medium">You're in — watch your inbox.</p>
        ) : (
          <form onSubmit={handleSubmit} className="flex gap-0 max-w-md mx-auto">
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
              className="input flex-1 border-r-0"
            />
            <button type="submit" className="btn-primary px-5 py-3 flex-shrink-0">
              <ArrowRight size={16} />
            </button>
          </form>
        )}

        <p className="text-xs text-brand-400 mt-4">
          Use <strong>WELCOME10</strong> for 10% off your first order.
        </p>
      </motion.div>
    </section>
  )
}
