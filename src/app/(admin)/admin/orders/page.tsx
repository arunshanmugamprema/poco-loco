'use client'
// src/app/(admin)/orders/page.tsx
import { useEffect, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  RefreshCw, ChevronDown, Truck, X,
  Package, User, MapPin, CreditCard, Calendar,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { formatPrice } from '@/lib/utils/currency'
import { formatDate, shortOrderId } from '@/lib/utils'

const STATUS_OPTIONS = [
  'PENDING','PAID','IN_PRODUCTION','SHIPPED','DELIVERED','REFUNDED','CANCELLED',
]

const STATUS_META: Record<string, { bg: string; text: string; label: string }> = {
  PENDING:       { bg: 'bg-white/10',     text: 'text-white/50',    label: 'Pending'       },
  PAID:          { bg: 'bg-blue-500/15',  text: 'text-blue-300',    label: 'Paid'          },
  IN_PRODUCTION: { bg: 'bg-purple-500/15',text: 'text-purple-300',  label: 'In Production' },
  SHIPPED:       { bg: 'bg-amber-500/15', text: 'text-amber-300',   label: 'Shipped'       },
  DELIVERED:     { bg: 'bg-green-500/15', text: 'text-green-300',   label: 'Delivered'     },
  REFUNDED:      { bg: 'bg-orange-500/15',text: 'text-orange-300',  label: 'Refunded'      },
  CANCELLED:     { bg: 'bg-red-500/15',   text: 'text-red-300',     label: 'Cancelled'     },
}

type OrderItem = {
  productName: string; color: string; size: string
  quantity: number; unitPrice: number; total: number; variantSku?: string
}

type Order = {
  id: string; status: string; currency: string; guestEmail?: string
  subtotal: number; shippingCost: number; tax: number; discount: number; total: number
  couponCode?: string; paymentMethod?: string; paymentProvider?: string
  trackingNumber?: string; carrier?: string
  createdAt: string; updatedAt: string
  items: OrderItem[]
  user?: { name?: string; email: string }
  address?: {
    name: string; line1: string; line2?: string
    city: string; state: string; postalCode: string; country: string
  }
}

// ── Detail panel ──────────────────────────────────────────────────────────────

function OrderPanel({ order, onClose, onUpdate }: {
  order: Order; onClose: () => void; onUpdate: (o: Order) => void
}) {
  const [trackingNum, setTrackingNum] = useState(order.trackingNumber ?? '')
  const [carrier,     setCarrier]     = useState(order.carrier ?? 'UPS')
  const [updating,    setUpdating]    = useState(false)
  const meta  = STATUS_META[order.status] ?? STATUS_META.PENDING
  const email = order.user?.email ?? order.guestEmail

  async function patch(body: object) {
    setUpdating(true)
    try {
      const res  = await fetch('/api/admin/orders', {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ orderId: order.id, ...body }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      onUpdate(data.order)
      toast.success('Order updated')
    } catch (err: any) {
      toast.error(err.message ?? 'Update failed')
    } finally {
      setUpdating(false)
    }
  }

  return (
    <motion.aside
      initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
      transition={{ type: 'tween', duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="fixed right-0 top-0 bottom-0 w-full max-w-lg bg-[#111110]
                 border-l border-white/10 flex flex-col z-50 shadow-2xl"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 flex-shrink-0">
        <div>
          <p className="font-mono text-white/60">{shortOrderId(order.id)}</p>
          <p className="text-xs text-white/30 mt-0.5">{formatDate(order.createdAt)}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${meta.bg} ${meta.text}`}>
            {meta.label}
          </span>
          <button onClick={onClose}
            className="w-8 h-8 flex items-center justify-center text-white/40
                       hover:text-white hover:bg-white/8 rounded-lg transition">
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto">

        {/* Customer */}
        <section className="px-6 py-5 border-b border-white/6">
          <p className="text-[10px] text-white/30 uppercase tracking-widest flex items-center gap-1.5 mb-2.5">
            <User size={9} /> Customer
          </p>
          <p className="text-sm text-white">{order.user?.name ?? 'Guest'}</p>
          {email && <p className="text-xs text-white/50 mt-0.5">{email}</p>}
        </section>

        {/* Address */}
        {order.address && (
          <section className="px-6 py-5 border-b border-white/6">
            <p className="text-[10px] text-white/30 uppercase tracking-widest flex items-center gap-1.5 mb-2.5">
              <MapPin size={9} /> Ship To
            </p>
            <p className="text-sm text-white/70 leading-relaxed">
              {order.address.name}<br />
              {order.address.line1}{order.address.line2 ? `, ${order.address.line2}` : ''}<br />
              {order.address.city}, {order.address.state} {order.address.postalCode}<br />
              {order.address.country}
            </p>
          </section>
        )}

        {/* Items */}
        <section className="px-6 py-5 border-b border-white/6">
          <p className="text-[10px] text-white/30 uppercase tracking-widest flex items-center gap-1.5 mb-3">
            <Package size={9} /> Items
          </p>
          <div className="space-y-3">
            {order.items.map((item, i) => (
              <div key={i} className="flex justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <p className="text-white/90 font-medium truncate">{item.productName}</p>
                  <p className="text-xs text-white/40 mt-0.5">
                    {item.color} · {item.size} · ×{item.quantity}
                    {item.variantSku ? ` · ${item.variantSku}` : ''}
                  </p>
                </div>
                <p className="text-white/60 flex-shrink-0 text-xs">
                  {formatPrice(item.total ?? item.unitPrice * item.quantity, order.currency as 'USD'|'INR')}
                </p>
              </div>
            ))}
          </div>

          {/* Totals breakdown */}
          <div className="mt-4 pt-4 border-t border-white/10 space-y-1 text-xs">
            {[
              { label: 'Subtotal', value: order.subtotal },
              ...(order.discount > 0 ? [{ label: `Discount (${order.couponCode ?? ''})`, value: -order.discount, green: true }] : []),
              { label: 'Shipping', value: order.shippingCost, free: order.shippingCost === 0 },
              { label: 'Tax',      value: order.tax },
            ].map(({ label, value, green, free }: any) => (
              <div key={label} className={`flex justify-between ${green ? 'text-green-400' : 'text-white/40'}`}>
                <span>{label}</span>
                <span>{free ? 'Free' : `${green && value < 0 ? '−' : ''}${formatPrice(Math.abs(value), order.currency as 'USD'|'INR')}`}</span>
              </div>
            ))}
            <div className="flex justify-between text-white font-semibold pt-2 border-t border-white/10">
              <span>Total</span>
              <span>{formatPrice(order.total, order.currency as 'USD'|'INR')}</span>
            </div>
          </div>
        </section>

        {/* Payment */}
        <section className="px-6 py-5 border-b border-white/6">
          <p className="text-[10px] text-white/30 uppercase tracking-widest flex items-center gap-1.5 mb-2.5">
            <CreditCard size={9} /> Payment
          </p>
          <p className="text-sm text-white/60 capitalize">
            {order.paymentProvider ?? '—'} · {order.currency}
          </p>
        </section>

        {/* Tracking */}
        <section className="px-6 py-5 border-b border-white/6">
          <p className="text-[10px] text-white/30 uppercase tracking-widest flex items-center gap-1.5 mb-3">
            <Truck size={9} /> Tracking
          </p>
          <div className="space-y-2.5">
            <input value={trackingNum} onChange={e => setTrackingNum(e.target.value)}
              placeholder="Tracking number…"
              className="w-full bg-white/5 border border-white/10 px-3 py-2.5 text-sm text-white
                         font-mono placeholder:text-white/25 outline-none focus:border-white/25" />
            <select value={carrier} onChange={e => setCarrier(e.target.value)}
              className="w-full bg-white/5 border border-white/10 px-3 py-2.5 text-sm text-white
                         outline-none focus:border-white/25">
              {['UPS','USPS','FedEx','DHL','BlueDart','Delhivery','Ekart'].map(c => (
                <option key={c} value={c} className="bg-[#111]">{c}</option>
              ))}
            </select>
            <button
              onClick={() => patch({
                trackingNumber: trackingNum, carrier,
                status: ['PAID','IN_PRODUCTION'].includes(order.status) ? 'SHIPPED' : order.status,
              })}
              disabled={updating || !trackingNum.trim()}
              className="w-full flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400
                         text-black text-sm font-semibold py-2.5 transition disabled:opacity-40"
            >
              <Truck size={14} />
              {order.status === 'SHIPPED' ? 'Update Tracking' : 'Mark Shipped + Notify Customer'}
            </button>
          </div>
        </section>

        {/* Status change */}
        <section className="px-6 py-5">
          <p className="text-[10px] text-white/30 uppercase tracking-widest mb-3">Change Status</p>
          <div className="grid grid-cols-2 gap-2">
            {STATUS_OPTIONS.map(s => {
              const m = STATUS_META[s]
              const isCurrent = order.status === s
              return (
                <button key={s}
                  disabled={isCurrent || updating}
                  onClick={() => patch({ status: s })}
                  className={`px-3 py-2 text-xs font-medium text-left transition rounded-sm
                    ${isCurrent
                      ? `${m.bg} ${m.text} cursor-default`
                      : 'bg-white/5 border border-white/10 text-white/50 hover:bg-white/12 hover:text-white'
                    }`}
                >
                  {m.label} {isCurrent ? '✓' : ''}
                </button>
              )
            })}
          </div>
        </section>
      </div>

      {/* Footer */}
      <div className="px-6 py-3 border-t border-white/10 flex-shrink-0">
        <p className="text-[10px] text-white/25 flex items-center gap-1.5">
          <Calendar size={9} /> Updated {formatDate(order.updatedAt)}
        </p>
      </div>
    </motion.aside>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function AdminOrdersPage() {
  const [orders,       setOrders]       = useState<Order[]>([])
  const [total,        setTotal]        = useState(0)
  const [loading,      setLoading]      = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [search,       setSearch]       = useState('')
  const [selected,     setSelected]     = useState<Order | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const qs  = statusFilter ? `?status=${statusFilter}` : ''
    const res = await fetch(`/api/admin/orders${qs}`)
    const data = await res.json()
    setOrders(data.orders ?? [])
    setTotal(data.total ?? 0)
    setLoading(false)
  }, [statusFilter])

  useEffect(() => { load() }, [load])

  const filtered = search
    ? orders.filter(o => {
        const q = search.toLowerCase()
        return (
          o.id.toLowerCase().includes(q) ||
          (o.user?.email ?? o.guestEmail ?? '').toLowerCase().includes(q)
        )
      })
    : orders

  function handleUpdate(updated: Order) {
    setOrders(prev => prev.map(o => o.id === updated.id ? updated : o))
    setSelected(updated)
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Orders</h1>
          <p className="text-white/40 text-sm mt-0.5">{total} total</p>
        </div>
        <button onClick={load}
          className="p-2 text-white/40 hover:text-white transition rounded-lg hover:bg-white/6">
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        <div className="flex flex-wrap gap-1.5 flex-1">
          {['', ...STATUS_OPTIONS].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 text-xs font-medium rounded-full transition
                ${statusFilter === s
                  ? 'bg-white text-black'
                  : 'bg-white/6 text-white/50 hover:bg-white/12 hover:text-white'}`}
            >
              {s ? STATUS_META[s].label : 'All'}
            </button>
          ))}
        </div>
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search email or ID…"
          className="bg-white/5 border border-white/10 px-3 py-1.5 text-sm text-white
                     placeholder:text-white/25 outline-none focus:border-white/25 w-52" />
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-white/30 text-sm text-center py-20">Loading orders…</div>
      ) : (
        <div className="border border-white/10">
          <table className="w-full text-sm">
            <thead className="bg-white/3 border-b border-white/10">
              <tr>
                {['Order','Customer','Status','Items','Total','Date',''].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs text-white/30
                                         uppercase tracking-wider font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map(order => {
                const m     = STATUS_META[order.status] ?? STATUS_META.PENDING
                const email = order.user?.email ?? order.guestEmail ?? '—'
                return (
                  <tr key={order.id}
                    onClick={() => setSelected(order)}
                    className={`hover:bg-white/3 transition cursor-pointer
                      ${selected?.id === order.id ? 'bg-white/5' : ''}`}
                  >
                    <td className="px-4 py-3 font-mono text-xs text-white/60">
                      {shortOrderId(order.id)}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs text-white/70 truncate max-w-[130px]">{email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${m.bg} ${m.text}`}>
                        {m.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-white/50 text-xs">{order.items.length}</td>
                    <td className="px-4 py-3 text-white font-medium text-xs">
                      {formatPrice(order.total, order.currency as 'USD'|'INR')}
                    </td>
                    <td className="px-4 py-3 text-white/30 text-xs">
                      {new Date(order.createdAt).toLocaleDateString('en-US',{month:'short',day:'numeric'})}
                    </td>
                    <td className="px-4 py-3">
                      <ChevronDown size={12} className="text-white/20" />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="text-center text-white/30 text-sm py-16">
              {search || statusFilter ? 'No orders match your filters.' : 'No orders yet.'}
            </p>
          )}
        </div>
      )}

      {/* Panel */}
      <AnimatePresence>
        {selected && (
          <>
            <motion.div key="bd" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
              className="fixed inset-0 bg-black/50 z-40" onClick={() => setSelected(null)} />
            <OrderPanel key="panel" order={selected} onClose={() => setSelected(null)} onUpdate={handleUpdate} />
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
