'use client'
// src/app/(store)/checkout/page.tsx
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js'
import toast from 'react-hot-toast'
import { useGuestCart, useCurrencyStore, selectSubtotal } from '@/store'
import { formatPrice, convertPrice, calcShipping, calcTax } from '@/lib/utils/currency'
import { Check, ChevronRight } from 'lucide-react'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

const addressSchema = z.object({
  name:       z.string().min(2),
  email:      z.string().email(),
  phone:      z.string().min(7).optional().or(z.literal('')),
  line1:      z.string().min(3),
  line2:      z.string().optional(),
  city:       z.string().min(2),
  state:      z.string().min(2),
  postalCode: z.string().min(3),
  country:    z.string().min(2),
})
type AddressForm = z.infer<typeof addressSchema>

type Step = 'address' | 'payment' | 'review'

// ── Inner checkout form (uses Stripe hooks) ────────────────────────────────────

function StripePaymentForm({
  orderId, total, currency, onSuccess,
}: {
  orderId: string; total: number; currency: string; onSuccess: () => void
}) {
  const stripe   = useStripe()
  const elements = useElements()
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!stripe || !elements) return
    setLoading(true)
    setError(null)

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/checkout/success?order_id=${orderId}`,
      },
    })
    if (error) { setError(error.message ?? 'Payment failed'); setLoading(false) }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <PaymentElement options={{ layout: 'tabs', wallets: { applePay: 'auto', googlePay: 'auto' } }} />
      {error && <p className="text-red-500 text-sm">{error}</p>}
      <button type="submit" disabled={!stripe || loading}
        className="btn-primary w-full justify-center py-4 text-base">
        {loading ? (
          <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : `Pay ${formatPrice(total, currency as 'USD' | 'INR')}`}
      </button>
    </form>
  )
}

// ── Razorpay handler ──────────────────────────────────────────────────────────

async function initiateRazorpay(params: {
  amount: number; orderId: string; email: string; name: string; phone?: string
  onSuccess: () => void
}) {
  const script = document.createElement('script')
  script.src = 'https://checkout.razorpay.com/v1/checkout.js'
  document.body.appendChild(script)
  await new Promise(res => { script.onload = res })

  const rzp = new (window as any).Razorpay({
    key:      process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    amount:   Math.round(params.amount * 100),    // paise
    currency: 'INR',
    name:     'ThreadHaus',
    description: `Order #${params.orderId}`,
    order_id: params.orderId,
    prefill:  { name: params.name, email: params.email, contact: params.phone },
    theme:    { color: '#111111' },
    handler: async (response: any) => {
      await fetch('/api/payments/razorpay/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...response, orderId: params.orderId }),
      })
      params.onSuccess()
    },
  })
  rzp.open()
}

// ── Main Checkout Component ───────────────────────────────────────────────────

export default function CheckoutPage() {
  const { data: session }   = useSession()
  const { currency }        = useCurrencyStore()
  const { items, clearCart } = useGuestCart()
  const subtotal = useGuestCart(selectSubtotal)

  const [step,           setStep]           = useState<Step>('address')
  const [clientSecret,   setClientSecret]   = useState<string | null>(null)
  const [orderId,        setOrderId]        = useState<string | null>(null)
  const [paymentMethod,  setPaymentMethod]  = useState<'stripe' | 'razorpay'>('stripe')
  const [couponCode,     setCouponCode]     = useState('')
  const [discount,       setDiscount]       = useState(0)
  const [couponLoading,  setCouponLoading]  = useState(false)

  const { register, handleSubmit, watch, formState: { errors, isValid } } = useForm<AddressForm>({
    resolver: zodResolver(addressSchema),
    mode: 'onChange',
    defaultValues: {
      email:   session?.user?.email ?? '',
      name:    session?.user?.name  ?? '',
      country: currency === 'INR' ? 'IN' : 'US',
    },
  })

  const priceInCurrency = convertPrice(subtotal, currency)
  const shipping        = calcShipping(priceInCurrency, currency)
  const tax             = calcTax(priceInCurrency - discount, currency)
  const total           = priceInCurrency - discount + shipping + tax

  // Redirect if empty
  useEffect(() => {
    if (items.length === 0) window.location.href = '/cart'
  }, [items])

  async function applyUniqueCoupon() {
    if (!couponCode.trim()) return
    setCouponLoading(true)
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCode, subtotal: priceInCurrency, currency }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setDiscount(data.discount)
      toast.success(`${data.code} applied! You saved ${formatPrice(data.discount, currency)}`)
    } catch (err: any) {
      toast.error(err.message ?? 'Invalid coupon')
    } finally {
      setCouponLoading(false)
    }
  }

  async function onAddressSubmit(data: AddressForm) {
    try {
      // Create order + payment intent
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map(i => ({
            productId:   i.productId,
            variantId:   i.variantId,
            quantity:    i.quantity,
            unitPrice:   convertPrice(i.price, currency, i.priceInr),
            productName: i.name, color: i.color, size: i.size,
          })),
          address: data,
          currency,
          subtotal: priceInCurrency,
          shipping,
          tax,
          discount,
          total,
          couponCode: couponCode || undefined,
        }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)

      setOrderId(json.orderId)

      if (currency === 'INR' && paymentMethod === 'razorpay') {
        // Razorpay order ID from backend
        setClientSecret(json.razorpayOrderId)
      } else {
        setClientSecret(json.clientSecret)
      }
      setStep('payment')
    } catch (err: any) {
      toast.error(err.message ?? 'Failed to create order')
    }
  }

  const STEPS: { key: Step; label: string }[] = [
    { key: 'address', label: 'Shipping' },
    { key: 'payment', label: 'Payment' },
    { key: 'review',  label: 'Confirm' },
  ]

  if (items.length === 0) return null

  return (
    <div className="container-narrow py-12 md:py-20">
      {/* Step bar */}
      <div className="flex items-center justify-center gap-3 mb-12">
        {STEPS.map((s, i) => {
          const stepIdx  = STEPS.findIndex(x => x.key === step)
          const done     = i < stepIdx
          const current  = s.key === step
          return (
            <div key={s.key} className="flex items-center gap-3">
              <div className={`flex items-center gap-2 text-sm font-medium transition
                ${current ? 'text-brand-900 dark:text-white' : done ? 'text-green-600' : 'text-brand-400'}`}>
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
                  ${current ? 'bg-brand-900 text-white dark:bg-white dark:text-brand-900'
                    : done ? 'bg-green-500 text-white' : 'border border-brand-300 dark:border-brand-700'}`}>
                  {done ? <Check size={12} /> : i + 1}
                </span>
                {s.label}
              </div>
              {i < STEPS.length - 1 && <ChevronRight size={14} className="text-brand-300" />}
            </div>
          )
        })}
      </div>

      <div className="grid md:grid-cols-[1fr_340px] gap-10">

        {/* Left — form */}
        <div>
          {/* ── Address Step ── */}
          {step === 'address' && (
            <form onSubmit={handleSubmit(onAddressSubmit)} className="space-y-5">
              <h2 className="font-display text-2xl mb-6">Shipping Information</h2>

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="label">Full Name</label>
                  <input {...register('name')} className="input" placeholder="John Doe" />
                  {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="label">Email</label>
                  <input {...register('email')} type="email" className="input" placeholder="john@example.com" />
                  {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="label">Phone (optional)</label>
                  <input {...register('phone')} className="input" placeholder="+1 555 000 0000" />
                </div>
                <div className="col-span-2">
                  <label className="label">Address Line 1</label>
                  <input {...register('line1')} className="input" placeholder="123 Main Street" />
                  {errors.line1 && <p className="text-red-500 text-xs mt-1">{errors.line1.message}</p>}
                </div>
                <div className="col-span-2">
                  <label className="label">Address Line 2 (optional)</label>
                  <input {...register('line2')} className="input" placeholder="Apt, Suite, etc." />
                </div>
                <div>
                  <label className="label">City</label>
                  <input {...register('city')} className="input" />
                  {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city.message}</p>}
                </div>
                <div>
                  <label className="label">State / Province</label>
                  <input {...register('state')} className="input" />
                </div>
                <div>
                  <label className="label">Postal Code</label>
                  <input {...register('postalCode')} className="input" />
                </div>
                <div>
                  <label className="label">Country</label>
                  <select {...register('country')} className="input">
                    <option value="US">United States</option>
                    <option value="IN">India</option>
                    <option value="CA">Canada</option>
                    <option value="GB">United Kingdom</option>
                    <option value="AU">Australia</option>
                    <option value="SG">Singapore</option>
                  </select>
                </div>
              </div>

              {/* Payment method selector (INR → show Razorpay) */}
              {currency === 'INR' && (
                <div className="pt-4">
                  <p className="label mb-3">Payment Method</p>
                  <div className="grid grid-cols-2 gap-3">
                    {(['stripe', 'razorpay'] as const).map(m => (
                      <button key={m} type="button"
                        onClick={() => setPaymentMethod(m)}
                        className={`border p-3 text-sm font-medium text-left transition
                          ${paymentMethod === m
                            ? 'border-brand-900 dark:border-white bg-brand-50 dark:bg-brand-800'
                            : 'border-black/15 dark:border-white/15 hover:border-brand-500'}`}>
                        {m === 'stripe' ? '💳 Card / Global' : '🇮🇳 Razorpay / UPI'}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <button type="submit" className="btn-primary w-full justify-center py-4 mt-4">
                Continue to Payment
              </button>
            </form>
          )}

          {/* ── Payment Step ── */}
          {step === 'payment' && clientSecret && orderId && (
            <div>
              <h2 className="font-display text-2xl mb-6">Payment</h2>

              {paymentMethod === 'stripe' ? (
                <Elements
                  stripe={stripePromise}
                  options={{
                    clientSecret,
                    appearance: {
                      theme: 'stripe',
                      variables: {
                        colorPrimary: '#111111',
                        fontFamily:   'DM Sans, sans-serif',
                        borderRadius: '0px',
                      },
                    },
                  }}
                >
                  <StripePaymentForm
                    orderId={orderId}
                    total={total}
                    currency={currency}
                    onSuccess={() => {
                      clearCart()
                      window.location.href = `/checkout/success?order_id=${orderId}`
                    }}
                  />
                </Elements>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-brand-500">
                    You'll be redirected to Razorpay's secure checkout to pay via UPI, NetBanking, or Card.
                  </p>
                  <button
                    onClick={() => {
                      const vals = watch()
                      initiateRazorpay({
                        amount:    total,
                        orderId:   clientSecret,   // razorpay order id
                        email:     vals.email,
                        name:      vals.name,
                        phone:     vals.phone,
                        onSuccess: () => {
                          clearCart()
                          window.location.href = `/checkout/success?order_id=${orderId}`
                        },
                      })
                    }}
                    className="btn-primary w-full justify-center py-4"
                  >
                    Pay ₹{total.toLocaleString('en-IN')} with Razorpay
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right — order summary */}
        <div className="space-y-4">
          <h3 className="font-medium text-sm uppercase tracking-widest">Order Summary</h3>

          {/* Items */}
          <div className="space-y-3">
            {items.map(item => {
              const p = formatPrice(convertPrice(item.price, currency, item.priceInr) * item.quantity, currency)
              return (
                <div key={item.variantId} className="flex justify-between text-sm">
                  <div className="pr-4">
                    <p className="font-medium">{item.name}</p>
                    <p className="text-brand-400 text-xs">{item.color} · {item.size} ×{item.quantity}</p>
                  </div>
                  <span className="flex-shrink-0">{p}</span>
                </div>
              )
            })}
          </div>

          <div className="border-t border-black/10 dark:border-white/10 pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-brand-500">
              <span>Subtotal</span>
              <span>{formatPrice(priceInCurrency, currency)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount</span>
                <span>-{formatPrice(discount, currency)}</span>
              </div>
            )}
            <div className="flex justify-between text-brand-500">
              <span>Shipping</span>
              <span>{shipping === 0 ? 'Free' : formatPrice(shipping, currency)}</span>
            </div>
            <div className="flex justify-between text-brand-500">
              <span>Tax</span>
              <span>{formatPrice(tax, currency)}</span>
            </div>
            <div className="flex justify-between font-semibold text-base pt-2 border-t border-black/10 dark:border-white/10">
              <span>Total</span>
              <span>{formatPrice(total, currency)}</span>
            </div>
          </div>

          {/* Coupon input */}
          {step === 'address' && (
            <div className="flex gap-2">
              <input
                value={couponCode}
                onChange={e => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Coupon code"
                className="input flex-1 py-2.5 text-sm"
              />
              <button onClick={applyUniqueCoupon} disabled={couponLoading}
                className="btn-outline px-4 py-2.5 text-sm">
                {couponLoading ? '…' : 'Apply'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
