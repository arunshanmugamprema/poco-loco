// src/app/api/addresses/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/options'
import { prisma } from '@/lib/db/prisma'
import { z } from 'zod'

const addressSchema = z.object({
  name:       z.string().min(2, 'Name required'),
  line1:      z.string().min(3, 'Address required'),
  line2:      z.string().optional(),
  city:       z.string().min(2, 'City required'),
  state:      z.string().min(2, 'State required'),
  postalCode: z.string().min(3, 'Postal code required'),
  country:    z.string().length(2, 'Use 2-letter country code'),
  phone:      z.string().optional(),
  isDefault:  z.boolean().optional(),
})

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const addresses = await prisma.address.findMany({
    where:   { userId: (session.user as any).id },
    orderBy: [{ isDefault: 'desc' }, { id: 'asc' }],
  })

  return NextResponse.json({ addresses })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const userId = (session.user as any).id

  try {
    const body = addressSchema.parse(await req.json())

    // If this is set as default, unset others first
    if (body.isDefault) {
      await prisma.address.updateMany({
        where: { userId },
        data:  { isDefault: false },
      })
    }

    // If this is the first address, make it default automatically
    const count = await prisma.address.count({ where: { userId } })

    const address = await prisma.address.create({
      data: {
        ...body,
        userId,
        isDefault: body.isDefault ?? count === 0,
      },
    })

    return NextResponse.json({ address }, { status: 201 })
  } catch (err: any) {
    if (err.name === 'ZodError') {
      return NextResponse.json({ error: 'Validation failed', details: err.errors }, { status: 400 })
    }
    return NextResponse.json({ error: 'Failed to create address' }, { status: 500 })
  }
}
