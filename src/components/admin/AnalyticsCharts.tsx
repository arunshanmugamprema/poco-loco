'use client'
// src/components/admin/AnalyticsCharts.tsx
import { formatPrice } from '@/lib/utils/currency'

type DailyRevenue = { date: string; revenue: number }
type TopProduct   = { name: string; revenue: number; orders: number }
type StatusCount  = { status: string; count: number }

type Props = {
  dailyRevenue:   DailyRevenue[]
  topProducts:    TopProduct[]
  ordersByStatus: StatusCount[]
}

// Minimal SVG sparkline / bar chart — no external chart library needed
function RevenueChart({ data }: { data: DailyRevenue[] }) {
  if (!data.length) return null
  const max    = Math.max(...data.map(d => d.revenue), 1)
  const w      = 600
  const h      = 160
  const padX   = 4
  const stepX  = (w - padX * 2) / (data.length - 1)

  // Build SVG polyline points
  const points = data.map((d, i) => {
    const x = padX + i * stepX
    const y = h - 10 - ((d.revenue / max) * (h - 20))
    return `${x},${y}`
  }).join(' ')

  // Area path
  const firstX = padX
  const lastX  = padX + (data.length - 1) * stepX
  const area   = `M ${firstX},${h} L ${points.split(' ').map((p, i) => i === 0 ? p.replace(',', ` ${p.split(',')[1]} M `) : p).join(' ')} M ${firstX},${h - 10 - ((data[0].revenue / max) * (h - 20))} ${points} L ${lastX},${h} Z`

  // Simpler: just use the line + fill below
  const linePath = `M ${data.map((d, i) => {
    const x = padX + i * stepX
    const y = h - 10 - ((d.revenue / max) * (h - 20))
    return `${x},${y}`
  }).join(' L ')}`

  const areaPath = linePath + ` L ${lastX},${h} L ${firstX},${h} Z`

  return (
    <div className="bg-white/3 border border-white/10 rounded-xl p-5">
      <p className="text-xs text-white/40 uppercase tracking-wider mb-4">Daily Revenue (30d)</p>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full overflow-visible">
        <defs>
          <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(255,255,255,0.15)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map(frac => {
          const y = h - 10 - frac * (h - 20)
          return (
            <g key={frac}>
              <line x1={padX} y1={y} x2={w - padX} y2={y}
                stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
              <text x={padX} y={y - 3} fill="rgba(255,255,255,0.25)" fontSize="9">
                {formatPrice(max * frac, 'USD')}
              </text>
            </g>
          )
        })}
        {/* Area fill */}
        <path d={areaPath} fill="url(#grad)" />
        {/* Line */}
        <path d={linePath} fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="1.5"
          strokeLinejoin="round" strokeLinecap="round" />
        {/* Dots on data points (every 5th) */}
        {data.filter((_, i) => i % 5 === 0).map((d, i) => {
          const realI = i * 5
          const x = padX + realI * stepX
          const y = h - 10 - ((d.revenue / max) * (h - 20))
          return (
            <g key={realI}>
              <circle cx={x} cy={y} r="3" fill="white" />
              <text x={x} y={h + 12} fill="rgba(255,255,255,0.3)" fontSize="8" textAnchor="middle">
                {d.date}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

function TopProductsBar({ data }: { data: TopProduct[] }) {
  const max = Math.max(...data.map(d => d.revenue), 1)
  return (
    <div className="bg-white/3 border border-white/10 rounded-xl p-5">
      <p className="text-xs text-white/40 uppercase tracking-wider mb-4">Top Products by Revenue</p>
      <div className="space-y-3">
        {data.map(p => (
          <div key={p.name}>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-white/70 truncate pr-2">{p.name}</span>
              <span className="text-white/40 flex-shrink-0">
                {formatPrice(p.revenue, 'USD')} · {p.orders} orders
              </span>
            </div>
            <div className="h-1.5 bg-white/8 rounded-full overflow-hidden">
              <div
                className="h-full bg-white/50 rounded-full transition-all duration-700"
                style={{ width: `${(p.revenue / max) * 100}%` }}
              />
            </div>
          </div>
        ))}
        {data.length === 0 && (
          <p className="text-white/25 text-sm">No data yet</p>
        )}
      </div>
    </div>
  )
}

function StatusDonut({ data }: { data: StatusCount[] }) {
  const total = data.reduce((s, d) => s + d.count, 0)

  const STATUS_HEX: Record<string, string> = {
    PENDING:       '#555',
    PAID:          '#60a5fa',
    'IN PRODUCTION': '#a78bfa',
    SHIPPED:       '#fbbf24',
    DELIVERED:     '#4ade80',
    REFUNDED:      '#fb923c',
    CANCELLED:     '#f87171',
  }

  // Simple table instead of donut (no SVG arc math)
  return (
    <div className="bg-white/3 border border-white/10 rounded-xl p-5">
      <p className="text-xs text-white/40 uppercase tracking-wider mb-4">Orders by Status</p>
      <div className="space-y-2.5">
        {data.map(d => {
          const pct = total > 0 ? Math.round((d.count / total) * 100) : 0
          const hex = STATUS_HEX[d.status.toUpperCase().replace(' ', '_')] ?? '#555'
          return (
            <div key={d.status} className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ background: hex }} />
              <span className="text-xs text-white/60 capitalize flex-1">{d.status.toLowerCase()}</span>
              <div className="w-24 h-1 bg-white/8 rounded-full overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${pct}%`, background: hex }} />
              </div>
              <span className="text-xs text-white/40 w-8 text-right">{d.count}</span>
            </div>
          )
        })}
        {data.length === 0 && <p className="text-white/25 text-sm">No data yet</p>}
      </div>
      <p className="text-xs text-white/25 mt-4 pt-4 border-t border-white/6">
        {total} total orders
      </p>
    </div>
  )
}

export default function AnalyticsCharts({ dailyRevenue, topProducts, ordersByStatus }: Props) {
  return (
    <div className="space-y-5">
      <RevenueChart data={dailyRevenue} />
      <div className="grid md:grid-cols-2 gap-5">
        <TopProductsBar data={topProducts} />
        <StatusDonut data={ordersByStatus} />
      </div>
    </div>
  )
}
