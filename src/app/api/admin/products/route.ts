// src/app/api/admin/products/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/options'
import { prisma } from '@/lib/db/prisma'

function requireAdmin(session: any) {
  if (session?.user?.role !== 'ADMIN')
    throw new Error('FORBIDDEN')
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  try { requireAdmin(session) } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const q = searchParams.get('q')

  const where: any = {}
  if (q) where.name = { contains: q, mode: 'insensitive' }

  const products = await prisma.product.findMany({
    where,
    include: {
      _count: { select: { variants: true, reviews: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ products })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  try { requireAdmin(session) } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const { variants, ...productData } = body

  const product = await prisma.product.create({
    data: {
      ...productData,
      variants: variants?.length
        ? { create: variants }
        : undefined,
    },
    include: { variants: true },
  })

  return NextResponse.json({ product }, { status: 201 })
}
