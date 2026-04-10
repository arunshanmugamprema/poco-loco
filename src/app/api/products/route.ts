// src/app/api/products/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/options'
import { prisma } from '@/lib/db/prisma'
import { z } from 'zod'

const INCLUDE = {
  variants: { where: { isActive: true } },
  reviews:  { select: { rating: true } },
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const category = searchParams.get('category')
  const q        = searchParams.get('q')
  const featured = searchParams.get('featured') === 'true'
  const idsParam = searchParams.get('ids')    // comma-separated IDs for wishlist
  const limit    = Math.min(100, parseInt(searchParams.get('limit') ?? '12'))
  const page     = Math.max(1, parseInt(searchParams.get('page') ?? '1'))

  const where: any = { isActive: true }
  if (category) where.category  = category
  if (featured) where.isFeatured = true
  if (q)        where.OR = [
    { name:        { contains: q, mode: 'insensitive' } },
    { description: { contains: q, mode: 'insensitive' } },
    { category:    { contains: q, mode: 'insensitive' } },
  ]
  if (idsParam) {
    const ids = idsParam.split(',').filter(Boolean)
    where.id = { in: ids }
  }

  try {
    const skip = idsParam ? 0 : (page - 1) * limit

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: INCLUDE,
        skip,
        take:    limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.product.count({ where }),
    ])

    return NextResponse.json({
      products,
      total,
      page,
      pages: Math.ceil(total / limit),
    })
  } catch (err) {
    console.error('Products GET error:', err)
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 })
  }
}

const createSchema = z.object({
  slug:           z.string().min(1),
  name:           z.string().min(1),
  description:    z.string().min(1),
  details:        z.string().optional(),
  category:       z.string().min(1),
  tags:           z.array(z.string()).default([]),
  images:         z.array(z.string()).default([]),
  basePrice:      z.number().positive(),
  basePriceInr:   z.number().positive().optional(),
  isFeatured:     z.boolean().default(false),
  seoTitle:       z.string().optional(),
  seoDescription: z.string().optional(),
})

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if ((session?.user as any)?.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const body = createSchema.parse(await req.json())
    const product = await prisma.product.create({ data: body, include: INCLUDE })
    return NextResponse.json({ product }, { status: 201 })
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json({ error: err.errors[0]?.message }, { status: 400 })
    }
    if (err.code === 'P2002') {
      return NextResponse.json({ error: 'A product with that slug already exists' }, { status: 409 })
    }
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 })
  }
}
