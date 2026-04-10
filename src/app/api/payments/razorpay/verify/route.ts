// src/app/api/payments/razorpay/verify/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { verifyRazorpaySignature } from '@/lib/payments/razorpay'
import { prisma } from '@/lib/db/prisma'
import { sendOrderConfirmation } from '@/lib/email'
import { z } from 'zod'

const schema = z.object({
  razorpay_order_id:   z.string(),
  razorpay_payment_id: z.string(),
  razorpay_signature:  z.string(),
  orderId:             z.string(),
})

export async function POST(req: NextRequest) {
  try {
    const body = schema.parse(await req.json())

    const valid = verifyRazorpaySignature({
      orderId:   body.razorpay_order_id,
      paymentId: body.razorpay_payment_id,
      signature: body.razorpay_signature,
    })

    if (!valid) {
      return NextResponse.json({ error: 'Invalid payment signature' }, { status: 400 })
    }

    const order = await prisma.order.update({
      where: { id: body.orderId },
      data: {
        status:          'PAID',
        paymentMethod:   'razorpay',
        paymentIntentId: body.razorpay_payment_id,
        updatedAt:       new Date(),
      },
      include: { items: true },
    })

    // Restore stock is NOT needed here — it was already decremented at order creation
    // Send confirmation email
    const email = order.guestEmail
    if (email) {
      await sendOrderConfirmation(order as any, email).catch(e =>
        console.error('Email send failed:', e)
      )
    }

    return NextResponse.json({ success: true, orderId: order.id })
  } catch (err: any) {
    console.error('Razorpay verify error:', err)
    if (err.name === 'ZodError') {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
    }
    return NextResponse.json({ error: 'Verification failed' }, { status: 500 })
  }
}
