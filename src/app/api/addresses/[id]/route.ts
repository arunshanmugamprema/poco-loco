// src/app/api/addresses/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/options'
import { prisma } from '@/lib/db/prisma'
import { z } from 'zod'

type Params = { params: { id: string } }

const updateSchema = z.object({
  name:       z.string().min(2).optional(),
  line1:      z.string().min(3).optional(),
  line2:      z.string().optional(),
  city:       z.string().min(2).optional(),
  state:      z.string().min(2).optional(),
  postalCode: z.string().min(3).optional(),
  country:    z.string().length(2).optional(),
  phone:      z.string().optional(),
  isDefault:  z.boolean().optional(),
})

async function getOwned(addressId: string, userId: string) {
  const address = await prisma.address.findUnique({ where: { id: addressId } })
  if (!address || address.userId !== userId) return null
  return address
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const userId = (session.user as any).id

  const existing = await getOwned(params.id, userId)
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  try {
    const body = updateSchema.parse(await req.json())

    // If setting as default, clear all others first
    if (body.isDefault) {
      await prisma.address.updateMany({
        where: { userId, id: { not: params.id } },
        data:  { isDefault: false },
      })
    }

    const address = await prisma.address.update({
      where: { id: params.id },
      data:  body,
    })

    return NextResponse.json({ address })
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json({ error: 'Validation failed', details: err.errors }, { status: 400 })
    }
    return NextResponse.json({ error: 'Failed to update address' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const userId = (session.user as any).id

  const existing = await getOwned(params.id, userId)
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  await prisma.address.delete({ where: { id: params.id } })

  // If deleted address was default, promote the next one
  if (existing.isDefault) {
    const next = await prisma.address.findFirst({ where: { userId } })
    if (next) await prisma.address.update({ where: { id: next.id }, data: { isDefault: true } })
  }

  return NextResponse.json({ success: true })
}
