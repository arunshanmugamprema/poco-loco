'use client'
// src/components/checkout/CheckoutSuccessClient.tsx
import { useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { CheckCircle2, Package, Mail, ShoppingBag } from 'lucide-react'
import { useGuestCart } from '@/store'

export default function CheckoutSuccessClient() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get('order_id')
  const shortId = orderId ? '#TH-' + orderId.slice(-6).toUpperCase() : ''
  const { clearCart } = useGuestCart()

  // Clear cart once on mount — stable reference so no exhaustive-deps issue
  useEffect(() => {
    clearCart()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const STEPS = [
    { icon: Package, time: 'Within 24 hrs',     desc: 'Order enters production' },
    { icon: Package, time: '3–5 business days', desc: 'Printed, quality-checked & packed' },
    { icon: Mail,    time: 'Shipping day',       desc: 'Tracking number sent to your email' },
  ]

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md text-center">

        {/* Animated checkmark */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 18 }}
          className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full
                     flex items-center justify-center mx-auto mb-6"
        >
          <CheckCircle2 size={40} className="text-green-600 dark:text-green-400" />
        </motion.div>

        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18, duration: 0.5 }}
        >
          <h1 className="font-display text-4xl md:text-5xl mb-3">Order Confirmed!</h1>
          {shortId && (
            <p className="font-mono text-sm text-brand-400 mb-4">{shortId}</p>
          )}
          <p className="text-brand-500 leading-relaxed mb-8">
            Thank you for your purchase. A confirmation email is on its way to you now.
          </p>
        </motion.div>

        {/* What's next timeline */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="border border-black/10 dark:border-white/10 text-left mb-8 overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-black/6 dark:border-white/6">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-400">
              What happens next
            </p>
          </div>
          <div className="divide-y divide-black/5 dark:divide-white/5">
            {STEPS.map(({ icon: Icon, time, desc }, i) => (
              <div key={i} className="flex items-start gap-4 px-5 py-4">
                <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center
                                bg-brand-100 dark:bg-brand-800 mt-0.5">
                  <Icon size={14} className="text-brand-500" />
                </div>
                <div>
                  <p className="text-sm font-medium">{time}</p>
                  <p className="text-xs text-brand-400 mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* CTA buttons */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45 }}
          className="flex flex-col sm:flex-row gap-3 justify-center"
        >
          <Link href="/account" className="btn-outline px-8 py-3 text-sm">
            View My Orders
          </Link>
          <Link href="/products" className="btn-primary px-8 py-3 text-sm">
            <ShoppingBag size={15} />
            Continue Shopping
          </Link>
        </motion.div>
      </div>
    </div>
  )
}
