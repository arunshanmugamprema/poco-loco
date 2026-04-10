// src/app/api/coupons/validate/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { z } from 'zod'

const schema = z.object({
  code:     z.string().min(1),
  subtotal: z.number().positive(),
  currency: z.enum(['USD', 'INR']),
})

export async function POST(req: NextRequest) {
  try {
    const { code, subtotal, currency } = schema.parse(await req.json())

    const coupon = await prisma.coupon.findUnique({
      where: { code: code.toUpperCase().trim() },
    })

    if (!coupon || !coupon.isActive) {
      return NextResponse.json({ error: 'Coupon not found or expired' }, { status: 404 })
    }

    if (coupon.expiresAt && coupon.expiresAt < new Date()) {
      return NextResponse.json({ error: 'This coupon has expired' }, { status: 400 })
    }

    if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
      return NextResponse.json({ error: 'Coupon usage limit has been reached' }, { status: 400 })
    }

    if (coupon.minOrderValue && subtotal < coupon.minOrderValue) {
      return NextResponse.json(
        { error: `Minimum order value is ${coupon.minOrderValue} ${currency}` },
        { status: 400 }
      )
    }

    const discount = coupon.type === 'PERCENTAGE'
      ? Math.round(subtotal * (coupon.value / 100) * 100) / 100
      : Math.min(coupon.value, subtotal)

    return NextResponse.json({
      code:     coupon.code,
      discount,
      type:     coupon.type,
      value:    coupon.value,
    })
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
    }
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
