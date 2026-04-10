// src/app/(admin)/analytics/page.tsx
import { prisma } from '@/lib/db/prisma'
import { formatPrice } from '@/lib/utils/currency'
import AnalyticsCharts from '@/components/admin/AnalyticsCharts'

export const revalidate = 60

async function getAnalyticsData() {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 864e5)
  const sevenDaysAgo  = new Date(Date.now() - 7 * 864e5)

  const [
    allOrders,
    recentOrders,
    topProducts,
    ordersByStatus,
  ] = await Promise.all([
    // Revenue by day (last 30 days)
    prisma.order.findMany({
      where:   { createdAt: { gte: thirtyDaysAgo }, status: { in: ['PAID','SHIPPED','DELIVERED'] } },
      select:  { total: true, createdAt: true, currency: true },
      orderBy: { createdAt: 'asc' },
    }),
    // Last 7 days stats
    prisma.order.aggregate({
      where:  { createdAt: { gte: sevenDaysAgo }, status: { in: ['PAID','SHIPPED','DELIVERED'] } },
      _sum:   { total: true },
      _count: { id: true },
    }),
    // Top products by revenue
    prisma.orderItem.groupBy({
      by:      ['productName'],
      _sum:    { total: true },
      _count:  { id: true },
      orderBy: { _sum: { total: 'desc' } },
      take:    6,
    }),
    // Orders by status
    prisma.order.groupBy({
      by:      ['status'],
      _count:  { id: true },
    }),
  ])

  // Build daily revenue series
  const dayMap = new Map<string, number>()
  for (let i = 29; i >= 0; i--) {
    const d = new Date(Date.now() - i * 864e5)
    dayMap.set(d.toISOString().split('T')[0], 0)
  }
  for (const o of allOrders) {
    const day = new Date(o.createdAt).toISOString().split('T')[0]
    dayMap.set(day, (dayMap.get(day) ?? 0) + o.total)
  }

  const dailyRevenue = Array.from(dayMap.entries()).map(([date, revenue]) => ({
    date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    revenue: Math.round(revenue * 100) / 100,
  }))

  return {
    dailyRevenue,
    last7Days: {
      revenue: recentOrders._sum.total ?? 0,
      orders:  recentOrders._count.id,
    },
    topProducts: topProducts.map(p => ({
      name:    p.productName,
      revenue: p._sum.total ?? 0,
      orders:  p._count.id,
    })),
    ordersByStatus: ordersByStatus.map(s => ({
      status: s.status.replace('_', ' '),
      count:  s._count.id,
    })),
  }
}

export default async function AnalyticsPage() {
  const data = await getAnalyticsData()

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Analytics</h1>
        <p className="text-white/40 text-sm mt-0.5">Last 30 days performance</p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          {
            label: '7-day Revenue',
            value: formatPrice(data.last7Days.revenue, 'USD'),
            sub:   'Paid orders only',
          },
          {
            label: '7-day Orders',
            value: data.last7Days.orders.toString(),
            sub:   'Completed orders',
          },
          {
            label: 'Avg Order Value',
            value: data.last7Days.orders > 0
              ? formatPrice(data.last7Days.revenue / data.last7Days.orders, 'USD')
              : '$0',
            sub: 'Last 7 days',
          },
          {
            label: 'Top Product',
            value: data.topProducts[0]?.name?.split(' ').slice(0, 2).join(' ') ?? '—',
            sub:   data.topProducts[0] ? formatPrice(data.topProducts[0].revenue, 'USD') + ' revenue' : '',
          },
        ].map(({ label, value, sub }) => (
          <div key={label} className="bg-white/4 border border-white/10 rounded-xl p-5">
            <p className="text-xs text-white/40 uppercase tracking-wider mb-2">{label}</p>
            <p className="text-2xl font-semibold truncate">{value}</p>
            {sub && <p className="text-xs text-white/30 mt-1">{sub}</p>}
          </div>
        ))}
      </div>

      <AnalyticsCharts
        dailyRevenue={data.dailyRevenue}
        topProducts={data.topProducts}
        ordersByStatus={data.ordersByStatus}
      />
    </div>
  )
}
