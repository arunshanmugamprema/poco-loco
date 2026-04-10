// src/app/api/admin/orders/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/options'
import { prisma } from '@/lib/db/prisma'
import { sendOrderShipped, sendOrderCancelled } from '@/lib/email'
import { z } from 'zod'

async function requireAdmin(session: any) {
  if ((session?.user as any)?.role !== 'ADMIN') throw new Error('FORBIDDEN')
}

// ── GET — list orders with filters ────────────────────────────────────────────
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  try { await requireAdmin(session) } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status') as string | null
    const limit  = Math.min(100, parseInt(searchParams.get('limit') ?? '50'))
    const offset = parseInt(searchParams.get('offset') ?? '0')

    const where: any = {}
    if (status) where.status = status

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          items:   true,
          address: true,
          user:    { select: { name: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
        take:    limit,
        skip:    offset,
      }),
      prisma.order.count({ where }),
    ])

    return NextResponse.json({ orders, total })
  } catch (err) {
    console.error('Admin orders fetch error:', err)
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 })
  }
}

// ── PATCH — update order status, tracking, carrier ────────────────────────────
const patchSchema = z.object({
  orderId:        z.string(),
  status:         z.string().optional(),
  trackingNumber: z.string().optional(),
  carrier:        z.string().optional(),
  notes:          z.string().optional(),
})

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  try { await requireAdmin(session) } catch {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const { orderId, status, trackingNumber, carrier, notes } =
      patchSchema.parse(await req.json())

    const updates: any = { updatedAt: new Date() }
    if (status)         updates.status         = status
    if (trackingNumber) updates.trackingNumber  = trackingNumber
    if (carrier)        updates.carrier         = carrier
    if (notes)          updates.notes           = notes

    const order = await prisma.order.update({
      where:   { id: orderId },
      data:    updates,
      include: {
        items:   true,
        address: true,
        user:    { select: { name: true, email: true } },
      },
    })

    // Trigger customer emails on status transitions
    const customerEmail = (order.user as any)?.email ?? order.guestEmail

    if (customerEmail) {
      if (status === 'SHIPPED' && order.trackingNumber) {
        await sendOrderShipped(order as any, customerEmail).catch(e =>
          console.error('Shipped email error:', e)
        )
      }
      if (status === 'CANCELLED') {
        await sendOrderCancelled(
          order as any,
          customerEmail,
          'Your order was cancelled by our team. If you were charged, a refund will appear within 5–10 business days.'
        ).catch(e => console.error('Cancelled email error:', e))
      }
    }

    return NextResponse.json({ order })
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json({ error: 'Invalid request data' }, { status: 400 })
    }
    console.error('Order update error:', err)
    return NextResponse.json({ error: err.message ?? 'Update failed' }, { status: 500 })
  }
}
