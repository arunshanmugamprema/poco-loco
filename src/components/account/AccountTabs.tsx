'use client'
// src/components/account/AccountTabs.tsx
import { useState } from 'react'
import Link from 'next/link'
import { signOut } from 'next-auth/react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Package, MapPin, User, LogOut, ChevronDown, ChevronUp,
  Truck, RotateCcw, Clock, CheckCircle2, XCircle, RefreshCw,
} from 'lucide-react'
import { formatPrice } from '@/lib/utils/currency'
import { formatDate, shortOrderId } from '@/lib/utils'
import AddressManager from '@/components/account/AddressManager'
import type { Order, Address } from '@/types'

// ── Status helpers ────────────────────────────────────────────────────────────

const STATUS_META: Record<string, { label: string; color: string; Icon: any }> = {
  PENDING:       { label: 'Pending',       color: 'text-brand-400',  Icon: Clock       },
  PAID:          { label: 'Confirmed',     color: 'text-blue-500',   Icon: CheckCircle2 },
  IN_PRODUCTION: { label: 'In Production', color: 'text-purple-500', Icon: RefreshCw   },
  SHIPPED:       { label: 'Shipped',       color: 'text-amber-500',  Icon: Truck       },
  DELIVERED:     { label: 'Delivered',     color: 'text-green-500',  Icon: CheckCircle2 },
  REFUNDED:      { label: 'Refunded',      color: 'text-orange-500', Icon: RotateCcw   },
  CANCELLED:     { label: 'Cancelled',     color: 'text-red-500',    Icon: XCircle     },
}

// ── Order card with expandable detail ────────────────────────────────────────

function OrderCard({ order }: { order: Order }) {
  const [expanded, setExpanded] = useState(false)
  const meta    = STATUS_META[order.status] ?? STATUS_META.PENDING
  const StatusIcon = meta.Icon

  return (
    <div className="border border-black/10 dark:border-white/10 overflow-hidden">
      {/* Header row — clickable */}
      <button
        onClick={() => setExpanded(e => !e)}
        className="w-full flex items-center gap-4 px-5 py-4 hover:bg-brand-50
                   dark:hover:bg-brand-900/40 transition text-left"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-1">
            <span className="font-mono text-sm font-medium">{shortOrderId(order.id)}</span>
            <span className={`flex items-center gap-1 text-xs font-semibold ${meta.color}`}>
              <StatusIcon size={11} />
              {meta.label}
            </span>
          </div>
          <p className="text-xs text-brand-400">
            {formatDate(order.createdAt)} · {(order.items as any[]).length} item{(order.items as any[]).length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="text-right flex-shrink-0 mr-3">
          <p className="font-medium text-sm">
            {formatPrice(order.total, order.currency as 'USD' | 'INR')}
          </p>
        </div>
        {expanded
          ? <ChevronUp size={15} className="text-brand-300 flex-shrink-0" />
          : <ChevronDown size={15} className="text-brand-300 flex-shrink-0" />
        }
      </button>

      {/* Expanded detail */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden"
          >
            <div className="border-t border-black/6 dark:border-white/6 px-5 py-5 space-y-5
                            bg-brand-50/50 dark:bg-brand-900/20">

              {/* Line items */}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-400 mb-3">
                  Items
                </p>
                <div className="space-y-3">
                  {(order.items as any[]).map((item, i) => (
                    <div key={i} className="flex items-center justify-between gap-4 text-sm">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{item.productName}</p>
                        <p className="text-xs text-brand-400 mt-0.5">
                          {item.color} · Size {item.size} · ×{item.quantity}
                        </p>
                      </div>
                      <p className="flex-shrink-0 font-medium">
                        {formatPrice(item.total ?? item.unitPrice * item.quantity, order.currency as 'USD' | 'INR')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order summary */}
              <div className="border-t border-black/6 dark:border-white/6 pt-4 space-y-1.5 text-sm">
                {order.discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
                    <span>-{formatPrice(order.discount, order.currency as 'USD' | 'INR')}</span>
                  </div>
                )}
                <div className="flex justify-between text-brand-500">
                  <span>Shipping</span>
                  <span>
                    {order.shippingCost === 0
                      ? 'Free'
                      : formatPrice(order.shippingCost, order.currency as 'USD' | 'INR')}
                  </span>
                </div>
                <div className="flex justify-between text-brand-500">
                  <span>Tax</span>
                  <span>{formatPrice(order.tax, order.currency as 'USD' | 'INR')}</span>
                </div>
                <div className="flex justify-between font-semibold pt-2 border-t border-black/6 dark:border-white/6">
                  <span>Total</span>
                  <span>{formatPrice(order.total, order.currency as 'USD' | 'INR')}</span>
                </div>
              </div>

              {/* Tracking */}
              {order.trackingNumber && (
                <div className="flex items-start gap-3 bg-amber-50 dark:bg-amber-900/20
                                border border-amber-200 dark:border-amber-700/30 px-4 py-3">
                  <Truck size={15} className="text-amber-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                      {order.carrier ?? 'Carrier'} Tracking
                    </p>
                    <p className="font-mono text-sm text-amber-800 dark:text-amber-300 mt-0.5">
                      {order.trackingNumber}
                    </p>
                  </div>
                </div>
              )}

              {/* Payment info */}
              {order.paymentMethod && (
                <p className="text-xs text-brand-400">
                  Paid via {order.paymentMethod}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ── Profile section ───────────────────────────────────────────────────────────

function ProfileSection({ user }: { user: any }) {
  return (
    <div className="max-w-sm space-y-5">
      <div className="w-16 h-16 rounded-full bg-brand-900 dark:bg-brand-100 flex items-center
                      justify-center text-white dark:text-brand-900 font-display text-2xl font-bold">
        {user.name?.[0]?.toUpperCase() ?? user.email?.[0]?.toUpperCase() ?? '?'}
      </div>

      <div className="space-y-4">
        <div>
          <label className="label">Name</label>
          <p className="input bg-brand-50 dark:bg-brand-800/50 cursor-default">
            {user.name ?? '—'}
          </p>
        </div>
        <div>
          <label className="label">Email</label>
          <p className="input bg-brand-50 dark:bg-brand-800/50 cursor-default">
            {user.email}
          </p>
        </div>
        <div>
          <label className="label">Role</label>
          <p className="input bg-brand-50 dark:bg-brand-800/50 cursor-default capitalize">
            {user.role?.toLowerCase() ?? 'Customer'}
          </p>
        </div>
      </div>

      <div className="pt-2 space-y-2">
        <p className="text-xs text-brand-400">
          To update your name or email, contact{' '}
          <a href="mailto:support@pocoloco.com" className="underline hover:text-accent transition">
            support@pocoloco.com
          </a>
        </p>
        <button
          onClick={() => signOut({ callbackUrl: '/' })}
          className="flex items-center gap-2 text-sm text-red-500 hover:text-red-600 transition mt-4"
        >
          <LogOut size={14} /> Sign out
        </button>
      </div>
    </div>
  )
}

// ── Main AccountTabs ──────────────────────────────────────────────────────────

const TABS = [
  { key: 'orders',    label: 'Orders',    icon: Package },
  { key: 'addresses', label: 'Addresses', icon: MapPin  },
  { key: 'profile',   label: 'Profile',   icon: User    },
] as const

type TabKey = typeof TABS[number]['key']

type Props = {
  orders:    Order[]
  addresses: Address[]
  user:      any
}

export default function AccountTabs({ orders, addresses, user }: Props) {
  const [tab, setTab] = useState<TabKey>('orders')

  return (
    <div>
      {/* Tab navigation */}
      <div className="flex border-b border-black/10 dark:border-white/10 mb-8 gap-1">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-1 pb-3 mr-5 text-sm font-medium border-b-2 transition
              ${tab === key
                ? 'border-brand-900 dark:border-white text-brand-900 dark:text-white'
                : 'border-transparent text-brand-400 hover:text-brand-700 dark:hover:text-brand-300'
              }`}
          >
            <Icon size={14} />
            {label}
            {key === 'orders' && orders.length > 0 && (
              <span className="ml-0.5 text-[10px] bg-brand-100 dark:bg-brand-800
                               text-brand-600 dark:text-brand-300 px-1.5 py-0.5 rounded-full">
                {orders.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Orders tab */}
      {tab === 'orders' && (
        <AnimatePresence mode="wait">
          <motion.div
            key="orders"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            {orders.length > 0 ? (
              orders.map(order => <OrderCard key={order.id} order={order} />)
            ) : (
              <div className="text-center py-20">
                <Package size={44} className="text-brand-200 dark:text-brand-700 mx-auto mb-4" />
                <p className="font-display text-xl mb-2">No orders yet</p>
                <p className="text-sm text-brand-400 mb-8">Your order history will appear here.</p>
                <Link href="/products" className="btn-primary">Browse Collection</Link>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      )}

      {/* Addresses tab */}
      {tab === 'addresses' && (
        <AnimatePresence mode="wait">
          <motion.div
            key="addresses"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <AddressManager initial={addresses} />
          </motion.div>
        </AnimatePresence>
      )}

      {/* Profile tab */}
      {tab === 'profile' && (
        <AnimatePresence mode="wait">
          <motion.div
            key="profile"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <ProfileSection user={user} />
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  )
}
