// src/app/api/recommendations/route.ts
// AI-style product recommendations using content-based + collaborative filtering
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'

const FALLBACK_INCLUDE = {
  variants: { where: { isActive: true }, take: 6 },
  reviews:  { select: { rating: true } },
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const productId = searchParams.get('productId')
  const userId    = searchParams.get('userId')
  const limit     = Math.min(8, parseInt(searchParams.get('limit') ?? '4'))

  try {
    // ── 1. Content-based: same category + shared tags ─────────────────────────
    if (productId) {
      const current = await prisma.product.findUnique({
        where:  { id: productId },
        select: { category: true, tags: true },
      })

      if (!current) {
        return NextResponse.json({ products: [], source: 'none' })
      }

      const products = await prisma.product.findMany({
        where: {
          isActive: true,
          id:       { not: productId },
          OR: [
            { category: current.category },
            ...(current.tags.length > 0
              ? [{ tags: { hasSome: current.tags } }]
              : []),
          ],
        },
        include: FALLBACK_INCLUDE,
        take:    limit,
        orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
      })

      return NextResponse.json({ products, source: 'content-based' })
    }

    // ── 2. Collaborative: products bought alongside user's history ────────────
    if (userId) {
      const userOrderItems = await prisma.orderItem.findMany({
        where:    { order: { userId } },
        select:   { productId: true },
        distinct: ['productId'],
      })

      const boughtIds = userOrderItems.map(o => o.productId)

      if (boughtIds.length > 0) {
        // Find products bought by others who share purchase history
        const coItems = await prisma.orderItem.groupBy({
          by:      ['productId'],
          where: {
            productId: { notIn: boughtIds },
            order:     {
              status: { in: ['PAID', 'SHIPPED', 'DELIVERED'] },
              items:  { some: { productId: { in: boughtIds } } },
            },
          },
          _count:  { productId: true },
          orderBy: { _count: { productId: 'desc' } },
          take:    limit * 2,
        })

        const recIds = coItems.map(c => c.productId)

        if (recIds.length > 0) {
          const products = await prisma.product.findMany({
            where:   { id: { in: recIds }, isActive: true },
            include: FALLBACK_INCLUDE,
            take:    limit,
          })
          return NextResponse.json({ products, source: 'collaborative' })
        }
      }
    }

    // ── 3. Fallback: featured products ────────────────────────────────────────
    const products = await prisma.product.findMany({
      where:   { isActive: true, isFeatured: true },
      include: FALLBACK_INCLUDE,
      take:    limit,
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({ products, source: 'featured' })
  } catch (err) {
    console.error('Recommendations error:', err)
    return NextResponse.json({ products: [], source: 'error' })
  }
}
