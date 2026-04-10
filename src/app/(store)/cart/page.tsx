'use client'
// src/app/(store)/cart/page.tsx
import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag, X } from 'lucide-react'
import { useGuestCart, useCurrencyStore, selectSubtotal } from '@/store'
import { formatPrice, convertPrice, calcShipping, calcTax } from '@/lib/utils/currency'
import toast from 'react-hot-toast'

export default function CartPage() {
  const { items, removeItem, updateQty, clearCart } = useGuestCart()
  const subtotal = useGuestCart(selectSubtotal)
  const { currency } = useCurrencyStore()

  const [couponCode,    setCouponCode]    = useState('')
  const [discount,      setDiscount]      = useState(0)
  const [appliedCoupon, setAppliedCoupon] = useState('')
  const [couponLoading, setCouponLoading] = useState(false)

  const priceInCurrency = convertPrice(subtotal, currency)
  const shipping        = calcShipping(priceInCurrency, currency)
  const tax             = calcTax(priceInCurrency - discount, currency)
  const total           = priceInCurrency - discount + shipping + tax
  const freeShipThresh  = currency === 'INR' ? 2999 : 75
  const toFreeShip      = Math.max(0, freeShipThresh - priceInCurrency)

  async function applyUniqueCoupon() {
    if (!couponCode.trim()) return
    setCouponLoading(true)
    try {
      const res  = await fetch('/api/coupons/validate', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ code: couponCode.toUpperCase(), subtotal: priceInCurrency, currency }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setDiscount(data.discount)
      setAppliedCoupon(data.code)
      toast.success(`${data.code} — saved ${formatPrice(data.discount, currency)}!`)
    } catch (err: any) {
      toast.error(err.message ?? 'Invalid coupon')
    } finally {
      setCouponLoading(false)
    }
  }

  function removeCoupon() {
    setDiscount(0)
    setAppliedCoupon('')
    setCouponCode('')
  }

  if (items.length === 0) {
    return (
      <div className="container-narrow py-24 text-center">
        <ShoppingBag size={56} className="text-brand-200 dark:text-brand-700 mx-auto mb-6" />
        <h1 className="font-display text-3xl mb-3">Your cart is empty</h1>
        <p className="text-brand-400 mb-8">Add something worth keeping.</p>
        <Link href="/products" className="btn-primary">Browse Collection</Link>
      </div>
    )
  }

  return (
    <div className="container-wide py-10 md:py-16">
      <h1 className="font-display text-3xl md:text-4xl mb-10">
        Your Cart
        <span className="text-brand-300 ml-3 text-xl font-sans font-normal">
          ({items.reduce((s, i) => s + i.quantity, 0)} items)
        </span>
      </h1>

      <div className="grid lg:grid-cols-[1fr_360px] gap-10">

        {/* ── Items ──────────────────────────────────────────────── */}
        <div>
          {/* Free shipping bar */}
          {toFreeShip > 0 && (
            <div className="mb-6 p-4 bg-brand-50 dark:bg-brand-900 border border-black/6 dark:border-white/6">
              <p className="text-sm text-brand-600 dark:text-brand-400 mb-2">
                Add <strong>{formatPrice(toFreeShip, currency)}</strong> more for free shipping
              </p>
              <div className="h-1 bg-brand-200 dark:bg-brand-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand-900 dark:bg-white rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, (priceInCurrency / freeShipThresh) * 100)}%` }}
                />
              </div>
            </div>
          )}

          {/* Column headers (desktop) */}
          <div className="hidden md:grid grid-cols-[1fr_120px_100px_40px] gap-4 pb-3
                          border-b border-black/10 dark:border-white/10 text-xs font-medium
                          uppercase tracking-widest text-brand-400">
            <span>Product</span>
            <span className="text-center">Quantity</span>
            <span className="text-right">Price</span>
            <span />
          </div>

          <AnimatePresence mode="popLayout">
            {items.map(item => {
              const itemPrice = convertPrice(item.price, currency, item.priceInr)
              return (
                <motion.div
                  key={item.variantId}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20, height: 0, marginBottom: 0 }}
                  transition={{ duration: 0.25 }}
                  className="grid md:grid-cols-[1fr_120px_100px_40px] gap-4 items-center
                             py-5 border-b border-black/6 dark:border-white/6"
                >
                  {/* Product info */}
                  <div className="flex gap-4 items-start min-w-0">
                    <Link
                      href={`/products/${item.slug}`}
                      className="w-20 h-24 flex-shrink-0 bg-brand-100 dark:bg-brand-800 overflow-hidden block"
                    >
                      {item.image ? (
                        <Image
                          src={item.image} alt={item.name}
                          width={80} height={96}
                          className="w-full h-full object-cover hover:scale-105 transition duration-300"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ShoppingBag size={20} className="text-brand-300" />
                        </div>
                      )}
                    </Link>
                    <div className="min-w-0">
                      <Link
                        href={`/products/${item.slug}`}
                        className="font-medium text-sm hover:text-accent transition line-clamp-2"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-brand-400 mt-1">
                        {item.color} · Size {item.size}
                      </p>
                      {/* Mobile price */}
                      <p className="text-sm font-medium mt-2 md:hidden">
                        {formatPrice(itemPrice * item.quantity, currency)}
                      </p>
                      {/* Mobile qty */}
                      <div className="flex items-center gap-1 mt-2 md:hidden">
                        <button
                          onClick={() =>
                            item.quantity === 1
                              ? removeItem(item.variantId)
                              : updateQty(item.variantId, item.quantity - 1)
                          }
                          className="w-7 h-7 border border-black/15 dark:border-white/15 flex items-center
                                     justify-center hover:bg-brand-50 dark:hover:bg-brand-800 transition"
                        >
                          {item.quantity === 1 ? <Trash2 size={11} /> : <Minus size={11} />}
                        </button>
                        <span className="w-8 text-center text-sm">{item.quantity}</span>
                        <button
                          onClick={() => updateQty(item.variantId, item.quantity + 1)}
                          disabled={item.quantity >= item.stock}
                          className="w-7 h-7 border border-black/15 dark:border-white/15 flex items-center
                                     justify-center hover:bg-brand-50 dark:hover:bg-brand-800 transition
                                     disabled:opacity-30"
                        >
                          <Plus size={11} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Desktop quantity */}
                  <div className="hidden md:flex items-center justify-center gap-1">
                    <button
                      onClick={() =>
                        item.quantity === 1
                          ? removeItem(item.variantId)
                          : updateQty(item.variantId, item.quantity - 1)
                      }
                      className="w-8 h-8 border border-black/15 dark:border-white/15 flex items-center
                                 justify-center hover:bg-brand-50 dark:hover:bg-brand-800 transition"
                    >
                      {item.quantity === 1 ? <Trash2 size={12} /> : <Minus size={12} />}
                    </button>
                    <span className="w-10 text-center text-sm font-medium">{item.quantity}</span>
                    <button
                      onClick={() => updateQty(item.variantId, item.quantity + 1)}
                      disabled={item.quantity >= item.stock}
                      className="w-8 h-8 border border-black/15 dark:border-white/15 flex items-center
                                 justify-center hover:bg-brand-50 dark:hover:bg-brand-800 transition
                                 disabled:opacity-30"
                    >
                      <Plus size={12} />
                    </button>
                  </div>

                  {/* Desktop price */}
                  <p className="hidden md:block text-right text-sm font-medium">
                    {formatPrice(itemPrice * item.quantity, currency)}
                  </p>

                  {/* Remove (desktop) */}
                  <button
                    onClick={() => removeItem(item.variantId)}
                    className="hidden md:flex items-center justify-center w-8 h-8 text-brand-300
                               hover:text-red-500 transition mx-auto"
                    aria-label="Remove item"
                  >
                    <X size={16} />
                  </button>
                </motion.div>
              )
            })}
          </AnimatePresence>

          {/* Clear cart */}
          <button
            onClick={() => { if (confirm('Clear your entire cart?')) clearCart() }}
            className="mt-6 text-xs text-brand-400 hover:text-red-500 transition underline underline-offset-2"
          >
            Clear cart
          </button>
        </div>

        {/* ── Summary sidebar ─────────────────────────────────────── */}
        <div className="lg:sticky lg:top-24 self-start space-y-4">
          <h2 className="font-medium text-sm uppercase tracking-widest">Order Summary</h2>

          {/* Coupon */}
          {appliedCoupon ? (
            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20
                            border border-green-200 dark:border-green-700/30">
              <div className="flex items-center gap-2">
                <Tag size={13} className="text-green-600" />
                <span className="text-sm font-medium text-green-700 dark:text-green-400">
                  {appliedCoupon}
                </span>
                <span className="text-xs text-green-600">
                  −{formatPrice(discount, currency)}
                </span>
              </div>
              <button onClick={removeCoupon} className="text-green-500 hover:text-green-700">
                <X size={14} />
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <input
                value={couponCode}
                onChange={e => setCouponCode(e.target.value.toUpperCase())}
                onKeyDown={e => e.key === 'Enter' && applyUniqueCoupon()}
                placeholder="Coupon code"
                className="input flex-1 py-2.5 text-sm"
              />
              <button
                onClick={applyUniqueCoupon}
                disabled={couponLoading || !couponCode.trim()}
                className="btn-outline px-4 py-2.5 text-sm disabled:opacity-40"
              >
                {couponLoading ? '…' : 'Apply'}
              </button>
            </div>
          )}

          {/* Totals */}
          <div className="border border-black/10 dark:border-white/10 p-5 space-y-3">
            <div className="flex justify-between text-sm text-brand-500">
              <span>Subtotal</span>
              <span>{formatPrice(priceInCurrency, currency)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-sm text-green-600">
                <span>Discount</span>
                <span>−{formatPrice(discount, currency)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm text-brand-500">
              <span>Shipping</span>
              <span>{shipping === 0 ? 'Free' : formatPrice(shipping, currency)}</span>
            </div>
            <div className="flex justify-between text-sm text-brand-500">
              <span>Tax</span>
              <span>{formatPrice(tax, currency)}</span>
            </div>
            <div className="flex justify-between font-semibold text-base pt-3
                            border-t border-black/10 dark:border-white/10">
              <span>Total</span>
              <span>{formatPrice(total, currency)}</span>
            </div>
          </div>

          <Link href="/checkout" className="btn-primary w-full justify-center py-4 text-base">
            Checkout <ArrowRight size={16} />
          </Link>

          <Link href="/products"
            className="block text-center text-xs text-brand-400 hover:text-brand-900
                       dark:hover:text-white transition underline underline-offset-2">
            ← Continue Shopping
          </Link>

          {/* Trust */}
          <div className="flex justify-center gap-5 pt-2">
            {['🔒 Secure', '↩ 30-day returns', '🚚 Fast shipping'].map(t => (
              <span key={t} className="text-[10px] text-brand-400">{t}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
