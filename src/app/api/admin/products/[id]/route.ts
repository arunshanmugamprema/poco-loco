// src/app/api/admin/products/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/options'
import { prisma } from '@/lib/db/prisma'

type Params = { params: { id: string } }

async function requireAdmin(session: any) {
  if (session?.user?.role !== 'ADMIN') {
    throw new Error('FORBIDDEN')
  }
}

// ── PUT — full product update with variants ────────────────────────────────────
export async function PUT(req: NextRequest, { params }: Params) {
  const session = await getServerSession(authOptions)
  try { await requireAdmin(session) } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const body = await req.json()
    const { variants, ...productData } = body

    // Update product
    const product = await prisma.product.update({
      where: { id: params.id },
      data:  productData,
    })

    // Upsert variants by SKU
    if (Array.isArray(variants) && variants.length > 0) {
      await Promise.all(
        variants.map((v: any) =>
          prisma.variant.upsert({
            where:  { sku: v.sku },
            update: {
              color:    v.color,
              colorHex: v.colorHex,
              size:     v.size,
              stock:    v.stock,
              isActive: v.isActive ?? true,
            },
            create: {
              productId: params.id,
              sku:       v.sku,
              color:     v.color,
              colorHex:  v.colorHex,
              size:      v.size,
              stock:     v.stock ?? 0,
            },
          })
        )
      )
    }

    return NextResponse.json({ product })
  } catch (err: any) {
    console.error('Product update error:', err)
    return NextResponse.json({ error: err.message ?? 'Update failed' }, { status: 500 })
  }
}

// ── PATCH — partial update (e.g. toggle isActive/isFeatured) ──────────────────
export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await getServerSession(authOptions)
  try { await requireAdmin(session) } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const body = await req.json()
    const product = await prisma.product.update({
      where: { id: params.id },
      data:  body,
    })
    return NextResponse.json({ product })
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? 'Update failed' }, { status: 500 })
  }
}

// ── DELETE — soft-delete by setting isActive=false, or hard delete ────────────
export async function DELETE(req: NextRequest, { params }: Params) {
  const session = await getServerSession(authOptions)
  try { await requireAdmin(session) } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const hard = searchParams.get('hard') === 'true'

  try {
    if (hard) {
      await prisma.product.delete({ where: { id: params.id } })
    } else {
      // Soft delete — hide from store but keep order history
      await prisma.product.update({
        where: { id: params.id },
        data:  { isActive: false },
      })
    }
    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message ?? 'Delete failed' }, { status: 500 })
  }
}
