'use client'
// src/components/cart/CartDrawer.tsx
import { useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ShoppingBag, Trash2, Plus, Minus } from 'lucide-react'
import { useGuestCart, useUIStore, useCurrencyStore, selectItemCount, selectSubtotal } from '@/store'
import { formatPrice, convertPrice, calcShipping } from '@/lib/utils/currency'

export default function CartDrawer() {
  const { cartOpen, setCartOpen } = useUIStore()
  const { items, removeItem, updateQty } = useGuestCart()
  const itemCount = useGuestCart(selectItemCount)
  const subtotal  = useGuestCart(selectSubtotal)
  const { currency } = useCurrencyStore()

  // Lock body scroll when open
  useEffect(() => {
    document.body.style.overflow = cartOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [cartOpen])

  const shippingCost = calcShipping(
    convertPrice(subtotal, currency), currency
  )
  const displaySubtotal = formatPrice(convertPrice(subtotal, currency, undefined), currency)
  const displayShipping = shippingCost === 0
    ? 'Free'
    : formatPrice(shippingCost, currency)
  const freeShippingThreshold = currency === 'INR' ? 2999 : 75
  const amountToFreeShip = freeShippingThreshold - convertPrice(subtotal, currency)

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            onClick={() => setCartOpen(false)}
          />

          {/* Drawer */}
          <motion.aside
            key="drawer"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md
                       bg-white dark:bg-brand-950 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-black/10 dark:border-white/10">
              <div className="flex items-center gap-2">
                <ShoppingBag size={18} />
                <h2 className="font-medium text-base">Your Cart</h2>
                {itemCount > 0 && (
                  <span className="bg-accent text-white text-[11px] font-bold px-1.5 py-0.5 rounded-full">
                    {itemCount}
                  </span>
                )}
              </div>
              <button onClick={() => setCartOpen(false)} className="btn-icon">
                <X size={18} />
              </button>
            </div>

            {/* Free shipping progress */}
            {amountToFreeShip > 0 && (
              <div className="px-5 py-3 bg-brand-50 dark:bg-brand-900 text-xs text-brand-600 dark:text-brand-400">
                Add <strong>{formatPrice(amountToFreeShip, currency)}</strong> more for free shipping
                <div className="mt-1.5 h-1 bg-brand-200 dark:bg-brand-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand-900 dark:bg-white rounded-full transition-all"
                    style={{ width: `${Math.min(100, (convertPrice(subtotal, currency) / freeShippingThreshold) * 100)}%` }}
                  />
                </div>
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto py-4 px-5 space-y-5">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center gap-4 py-20">
                  <ShoppingBag size={48} className="text-brand-200" />
                  <div>
                    <p className="font-medium mb-1">Your cart is empty</p>
                    <p className="text-sm text-brand-400">Add something beautiful</p>
                  </div>
                  <Link href="/products" onClick={() => setCartOpen(false)}
                    className="btn-outline mt-2">
                    Shop Now
                  </Link>
                </div>
              ) : (
                items.map(item => {
                  const itemPrice = formatPrice(
                    convertPrice(item.price, currency, item.priceInr) * item.quantity,
                    currency
                  )
                  return (
                    <motion.div key={item.variantId}
                      layout
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="flex gap-4"
                    >
                      {/* Image */}
                      <Link href={`/products/${item.slug}`} onClick={() => setCartOpen(false)}
                        className="w-20 h-24 flex-shrink-0 overflow-hidden bg-brand-100 dark:bg-brand-800">
                        {item.image ? (
                          <Image src={item.image} alt={item.name} width={80} height={96}
                            className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ShoppingBag size={20} className="text-brand-300" />
                          </div>
                        )}
                      </Link>

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <Link href={`/products/${item.slug}`} onClick={() => setCartOpen(false)}
                          className="text-sm font-medium hover:text-accent transition line-clamp-2">
                          {item.name}
                        </Link>
                        <p className="text-xs text-brand-400 mt-0.5">
                          {item.color} · Size {item.size}
                        </p>

                        <div className="flex items-center justify-between mt-2">
                          {/* Qty control */}
                          <div className="flex items-center border border-black/15 dark:border-white/15">
                            <button onClick={() => item.quantity === 1
                              ? removeItem(item.variantId)
                              : updateQty(item.variantId, item.quantity - 1)}
                              className="w-7 h-7 flex items-center justify-center hover:bg-brand-50 dark:hover:bg-brand-800 transition">
                              {item.quantity === 1 ? <Trash2 size={11} /> : <Minus size={11} />}
                            </button>
                            <span className="w-7 text-center text-xs">{item.quantity}</span>
                            <button onClick={() => updateQty(item.variantId, item.quantity + 1)}
                              className="w-7 h-7 flex items-center justify-center hover:bg-brand-50 dark:hover:bg-brand-800 transition">
                              <Plus size={11} />
                            </button>
                          </div>
                          <span className="text-sm font-medium">{itemPrice}</span>
                        </div>
                      </div>
                    </motion.div>
                  )
                })
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-black/10 dark:border-white/10 p-5 space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-brand-500">
                    <span>Subtotal</span><span>{displaySubtotal}</span>
                  </div>
                  <div className="flex justify-between text-brand-500">
                    <span>Shipping</span><span>{displayShipping}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-base pt-2 border-t border-black/10 dark:border-white/10">
                    <span>Estimated total</span>
                    <span>{formatPrice(
                      convertPrice(subtotal, currency) + (shippingCost === 0 ? 0 : shippingCost),
                      currency
                    )}</span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  onClick={() => setCartOpen(false)}
                  className="btn-primary w-full justify-center"
                >
                  Checkout
                </Link>
                <Link href="/cart" onClick={() => setCartOpen(false)}
                  className="block text-center text-xs text-brand-400 underline underline-offset-2 hover:text-brand-900 transition">
                  View full cart
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
