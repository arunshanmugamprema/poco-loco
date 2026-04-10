// src/app/(store)/account/page.tsx
import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth/options'
import { prisma } from '@/lib/db/prisma'
import AccountTabs from '@/components/account/AccountTabs'

export default async function AccountPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login?callbackUrl=/account')

  const userId = (session.user as any).id

  const [orders, addresses] = await Promise.all([
    prisma.order.findMany({
      where:   { userId },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.address.findMany({ where: { userId }, orderBy: { isDefault: 'desc' } }),
  ])

  return (
    <div className="container-narrow py-12 md:py-20">
      <div className="flex items-center justify-between mb-10">
        <div>
          <p className="text-xs tracking-widest uppercase text-brand-400 mb-1">My Account</p>
          <h1 className="font-display text-3xl">{session.user?.name ?? session.user?.email}</h1>
        </div>
      </div>
      <AccountTabs orders={orders as any} addresses={addresses as any} user={session.user as any} />
    </div>
  )
}
