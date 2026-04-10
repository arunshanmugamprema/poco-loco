// src/app/api/reviews/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/options'
import { prisma } from '@/lib/db/prisma'
import { z } from 'zod'

const schema = z.object({
  productId: z.string().cuid(),
  rating:    z.number().int().min(1).max(5),
  title:     z.string().max(120).optional(),
  body:      z.string().min(10, 'Review must be at least 10 characters').max(2000),
})

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const productId = searchParams.get('productId')
  if (!productId) return NextResponse.json({ error: 'productId required' }, { status: 400 })

  try {
    const reviews = await prisma.review.findMany({
      where:   { productId },
      include: { user: { select: { id: true, name: true, image: true } } },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json({ reviews })
  } catch {
    return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Sign in to leave a review' }, { status: 401 })
  }
  const userId = (session.user as any).id

  try {
    const body = schema.parse(await req.json())

    // Check if user has purchased this product (verified badge)
    const hasPurchased = await prisma.orderItem.findFirst({
      where: {
        productId: body.productId,
        order: {
          userId,
          status: { in: ['PAID', 'SHIPPED', 'DELIVERED'] },
        },
      },
    })

    const review = await prisma.review.upsert({
      where:  { userId_productId: { userId, productId: body.productId } },
      update: { rating: body.rating, title: body.title ?? null, body: body.body },
      create: {
        userId,
        productId: body.productId,
        rating:    body.rating,
        title:     body.title,
        body:      body.body,
        verified:  !!hasPurchased,
      },
      include: { user: { select: { id: true, name: true, image: true } } },
    })

    return NextResponse.json({ review }, { status: 201 })
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json(
        { error: err.errors[0]?.message ?? 'Invalid data' },
        { status: 400 }
      )
    }
    return NextResponse.json({ error: 'Failed to submit review' }, { status: 500 })
  }
}
