// src/app/api/orders/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/options'
import { prisma } from '@/lib/db/prisma'
import { stripe } from '@/lib/payments/stripe'
import { createRazorpayOrder } from '@/lib/payments/razorpay'
import { sendOrderConfirmation } from '@/lib/email'
import { z } from 'zod'

const orderSchema = z.object({
  items: z.array(z.object({
    productId:   z.string(),
    variantId:   z.string(),
    quantity:    z.number().int().positive(),
    unitPrice:   z.number().positive(),
    productName: z.string(),
    color:       z.string(),
    size:        z.string(),
  })),
  address: z.object({
    name: z.string(), email: z.string().email(),
    line1: z.string(), line2: z.string().optional(),
    city: z.string(), state: z.string(), postalCode: z.string(), country: z.string(),
    phone: z.string().optional(),
  }),
  currency:    z.enum(['USD', 'INR']),
  subtotal:    z.number(),
  shipping:    z.number(),
  tax:         z.number(),
  discount:    z.number().optional(),
  total:       z.number(),
  couponCode:  z.string().optional(),
})

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const body    = orderSchema.parse(await req.json())

    // Validate stock for each variant
    for (const item of body.items) {
      const variant = await prisma.variant.findUnique({ where: { id: item.variantId } })
      if (!variant || variant.stock < item.quantity) {
        return NextResponse.json({ error: `${item.productName} (${item.size}) is out of stock` }, { status: 400 })
      }
    }

    // Create order in DB
    const order = await prisma.order.create({
      data: {
        userId:     (session?.user as any)?.id ?? undefined,
        guestEmail: session ? undefined : body.address.email,
        status:     'PENDING',
        currency:   body.currency,
        subtotal:   body.subtotal,
        shippingCost: body.shipping,
        tax:        body.tax,
        discount:   body.discount ?? 0,
        total:      body.total,
        couponCode: body.couponCode,
        // Inline address snapshot
        items: {
          create: body.items.map(i => ({
            productId:   i.productId,
            variantId:   i.variantId,
            productName: i.productName,
            variantSku:  i.variantId,
            color:       i.color,
            size:        i.size,
            quantity:    i.quantity,
            unitPrice:   i.unitPrice,
            total:       i.unitPrice * i.quantity,
          })),
        },
      },
    })

    // Decrement stock (optimistic — if payment fails, webhook refunds)
    for (const item of body.items) {
      await prisma.variant.update({
        where: { id: item.variantId },
        data:  { stock: { decrement: item.quantity } },
      })
    }

    // Create payment intent
    if (body.currency === 'INR') {
      // Razorpay
      const rzpOrder = await createRazorpayOrder({
        amount:   Math.round(body.total * 100),
        currency: 'INR',
        receipt:  order.id,
        notes:    { orderId: order.id, email: body.address.email },
      })
      await prisma.order.update({
        where: { id: order.id },
        data:  { paymentIntentId: rzpOrder.id, paymentProvider: 'razorpay' },
      })
      return NextResponse.json({ orderId: order.id, razorpayOrderId: rzpOrder.id })
    } else {
      // Stripe
      const pi = await stripe.paymentIntents.create({
        amount:   Math.round(body.total * 100),
        currency: 'usd',
        automatic_payment_methods: { enabled: true },
        metadata: { orderId: order.id, email: body.address.email },
        receipt_email: body.address.email,
        description: `ThreadHaus Order ${order.id.slice(-6).toUpperCase()}`,
      })
      await prisma.order.update({
        where: { id: order.id },
        data:  { paymentIntentId: pi.id, paymentProvider: 'stripe' },
      })
      return NextResponse.json({ orderId: order.id, clientSecret: pi.client_secret })
    }
  } catch (err: any) {
    console.error('Order creation error:', err)
    if (err.name === 'ZodError') {
      return NextResponse.json({ error: 'Invalid request data', details: err.errors }, { status: 400 })
    }
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const orders = await prisma.order.findMany({
    where:   { userId: (session.user as any).id },
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json({ orders })
}
