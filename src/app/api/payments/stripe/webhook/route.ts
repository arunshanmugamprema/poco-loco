// src/app/api/payments/stripe/webhook/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/payments/stripe'
import { prisma } from '@/lib/db/prisma'
import { sendOrderConfirmation, sendOrderCancelled } from '@/lib/email'
import Stripe from 'stripe'

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig  = req.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const supabase = prisma

  switch (event.type) {
    case 'payment_intent.succeeded': {
      const pi = event.data.object as Stripe.PaymentIntent
      const found = await supabase.order.findFirst({ where: { paymentIntentId: pi.id }, include: { items: true } })
      if (found) {
        const order = await supabase.order.update({ where: { id: found.id }, data: { status: 'PAID', updatedAt: new Date() }, include: { items: true } })
        const email = pi.metadata.email || order.guestEmail
        if (email) await sendOrderConfirmation(order as any, email)
      }
      break
    }

    case 'payment_intent.payment_failed': {
      const pi = event.data.object as Stripe.PaymentIntent
      const found = await supabase.order.findFirst({ where: { paymentIntentId: pi.id }, include: { items: true } })
      if (found) {
        const order = await supabase.order.update({ where: { id: found.id }, data: { status: 'CANCELLED' }, include: { items: true } })
        for (const item of (order as any).items) {
          await supabase.variant.update({ where: { id: item.variantId }, data: { stock: { increment: item.quantity } } })
        }
        const email = pi.metadata.email || order.guestEmail
        if (email) await sendOrderCancelled(order as any, email, 'Your payment could not be processed.')
      }
      break
    }

    case 'charge.refunded': {
      const charge = event.data.object as Stripe.Charge
      const found = await supabase.order.findFirst({ where: { paymentIntentId: charge.payment_intent as string } })
      if (found) await supabase.order.update({ where: { id: found.id }, data: { status: 'REFUNDED' } })
      break
    }
  }

  return NextResponse.json({ received: true })
}
