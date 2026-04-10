'use client'
// src/components/home/SocialProof.tsx
import { motion } from 'framer-motion'
import { Star, Quote } from 'lucide-react'

const REVIEWS = [
  {
    name:   'Arjun S.',
    loc:    'Mumbai, IN',
    rating: 5,
    text:   'Finally a brand that gets weight and fit right. The Midnight Black Essential is my everyday go-to. Ordered three.',
    product: 'Essential Heavyweight Tee',
  },
  {
    name:   'Marcus T.',
    loc:    'New York, US',
    rating: 5,
    text:   'Exceptional quality. Washed it 30+ times and it still holds its shape. The garment dye gives it a unique character.',
    product: 'Vintage Washed Crew',
  },
  {
    name:   'Priya K.',
    loc:    'Bangalore, IN',
    rating: 5,
    text:   'The oversized drop shoulder is exactly the boxy fit I was looking for. Sizing is perfect, shipping was super fast.',
    product: 'Oversized Drop Shoulder',
  },
]

export function SocialProof() {
  return (
    <section className="section bg-brand-900 dark:bg-brand-950">
      <div className="container-wide">
        <div className="text-center mb-12">
          <p className="text-xs tracking-widest uppercase text-white/30 mb-3">What They Say</p>
          <h2 className="font-display text-4xl text-white">Loved by thousands</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {REVIEWS.map((r, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="bg-white/5 p-7 relative"
            >
              <Quote size={20} className="text-white/20 mb-4" />
              <div className="flex mb-4">
                {[...Array(r.rating)].map((_, j) => (
                  <Star key={j} size={12} className="fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-white/80 text-sm leading-relaxed mb-5">"{r.text}"</p>
              <div className="border-t border-white/10 pt-4">
                <p className="text-white text-sm font-medium">{r.name}</p>
                <p className="text-white/30 text-xs">{r.loc} · {r.product}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Trust row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 pt-12 border-t border-white/10">
          {[
            { num: '12,000+', label: 'Happy customers' },
            { num: '4.9★',    label: 'Average rating' },
            { num: '98%',     label: 'Would recommend' },
            { num: '30-day',  label: 'Free returns' },
          ].map(({ num, label }) => (
            <div key={label} className="text-center">
              <p className="font-display text-3xl text-white mb-1">{num}</p>
              <p className="text-xs text-white/40 uppercase tracking-wider">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default SocialProof
