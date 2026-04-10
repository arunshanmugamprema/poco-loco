// src/lib/payments/razorpay.ts
import Razorpay from 'razorpay'
import crypto from 'crypto'

function getRazorpay() {
  return new Razorpay({
    key_id:     process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
  })
}

export async function createRazorpayOrder(params: {
  amount: number; currency: string; receipt: string; notes?: Record<string, string>
}) {
  return getRazorpay().orders.create({
    amount:   params.amount,
    currency: params.currency,
    receipt:  params.receipt,
    notes:    params.notes,
  })
}

export function verifyRazorpaySignature(params: {
  orderId: string; paymentId: string; signature: string
}): boolean {
  const body    = `${params.orderId}|${params.paymentId}`
  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
    .update(body)
    .digest('hex')
  return expected === params.signature
}
