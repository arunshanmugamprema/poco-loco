// src/app/(admin)/dashboard/page.tsx
import { prisma } from '@/lib/db/prisma'
import { formatPrice } from '@/lib/utils/currency'
import { shortOrderId } from '@/lib/utils'
import Link from 'next/link'
import { TrendingUp, ShoppingBag, Package, Users } from 'lucide-react'

export const revalidate = 30

const STATUS_COLOR: Record<string, string> = {
  PENDING:       'text-white/40',
  PAID:          'text-blue-400',
  IN_PRODUCTION: 'text-purple-400',
  SHIPPED:       'text-amber-400',
  DELIVERED:     'text-green-400',
  REFUNDED:      'text-orange-400',
  CANCELLED:     'text-red-400',
}

export default async function AdminDashboard() {
  const [
    { _sum: { total: revenue } },
    orderCount,
    productCount,
    userCount,
    recentOrders,
    lowStockVariants,
  ] = await Promise.all([
    prisma.order.aggregate({ _sum: { total: true }, where: { status: { in: ['PAID','SHIPPED','DELIVERED'] } } }),
    prisma.order.count(),
    prisma.product.count({ where: { isActive: true } }),
    prisma.user.count(),
    prisma.order.findMany({
      take: 8, orderBy: { createdAt: 'desc' },
      include: { items: { take: 1 } },
    }),
    prisma.variant.findMany({
      where: { stock: { lte: 5, gt: 0 }, isActive: true },
      include: { product: { select: { name: true } } },
      take: 6,
    }),
  ])

  const stats = [
    { label: 'Total Revenue', value: formatPrice(revenue ?? 0, 'USD'), icon: TrendingUp, color: 'text-green-400' },
    { label: 'Total Orders',  value: orderCount.toLocaleString(),      icon: ShoppingBag, color: 'text-blue-400' },
    { label: 'Products',      value: productCount.toLocaleString(),    icon: Package,     color: 'text-purple-400' },
    { label: 'Customers',     value: userCount.toLocaleString(),       icon: Users,       color: 'text-amber-400' },
  ]

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-white/40 text-sm mt-0.5">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white/4 border border-white/10 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs text-white/40 uppercase tracking-wider">{label}</p>
              <Icon size={16} className={color} />
            </div>
            <p className="text-2xl font-semibold">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1fr_300px] gap-6">

        {/* Recent Orders */}
        <div className="bg-white/3 border border-white/10 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
            <h2 className="font-medium">Recent Orders</h2>
            <Link href="/admin/orders" className="text-xs text-white/40 hover:text-white transition">
              View all →
            </Link>
          </div>
          <div className="divide-y divide-white/5">
            {recentOrders.map(order => (
              <Link key={order.id} href={`/admin/orders`}
                className="flex items-center justify-between px-5 py-3 hover:bg-white/3 transition">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-white/40">
                    {shortOrderId(order.id)}
                  </span>
                  <span className={`text-xs font-medium ${STATUS_COLOR[order.status]}`}>
                    {order.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">
                    {formatPrice(order.total, order.currency as 'USD' | 'INR')}
                  </p>
                  <p className="text-xs text-white/30">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Low Stock */}
        <div className="bg-white/3 border border-white/10 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-white/10">
            <h2 className="font-medium">Low Stock Alert</h2>
            <p className="text-xs text-white/30 mt-0.5">Variants with ≤5 units</p>
          </div>
          <div className="divide-y divide-white/5">
            {lowStockVariants.map(v => (
              <div key={v.id} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium">{v.product.name}</p>
                  <p className="text-xs text-white/30">{v.color} · {v.size}</p>
                </div>
                <span className={`text-xs font-bold ${v.stock <= 2 ? 'text-red-400' : 'text-amber-400'}`}>
                  {v.stock} left
                </span>
              </div>
            ))}
            {lowStockVariants.length === 0 && (
              <p className="px-5 py-8 text-xs text-white/30 text-center">All variants in stock ✓</p>
            )}
          </div>
          <div className="px-5 py-3 border-t border-white/10">
            <Link href="/admin/products" className="text-xs text-white/40 hover:text-white transition">
              Manage inventory →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
