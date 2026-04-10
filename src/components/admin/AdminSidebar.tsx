'use client'
// src/components/admin/AdminSidebar.tsx
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Package, ShoppingBag,
  BarChart2, ExternalLink, LogOut,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/products',  label: 'Products',  icon: Package },
  { href: '/admin/orders',    label: 'Orders',    icon: ShoppingBag },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart2 },
]

export default function AdminSidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-60 bg-[#111110] border-r border-white/6 flex flex-col flex-shrink-0">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-white/6">
        <p className="font-display text-lg tracking-widest text-white">Poco Loco</p>
        <p className="text-[10px] text-white/30 uppercase tracking-widest mt-0.5">Admin</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {NAV.map(({ href, label, icon: Icon }) => {
          // Active if exact match, or starts with href for sub-pages
          const active = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition',
                active
                  ? 'bg-white/10 text-white'
                  : 'text-white/50 hover:text-white hover:bg-white/6'
              )}
            >
              <Icon
                size={15}
                className={active ? 'text-white' : 'text-white/40 group-hover:text-white/80'}
              />
              {label}
              {active && (
                <div className="ml-auto w-1 h-1 rounded-full bg-white opacity-60" />
              )}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-white/6 space-y-0.5">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm
                     text-white/30 hover:text-white hover:bg-white/6 transition"
        >
          <ExternalLink size={14} />
          View Store
        </Link>
        <Link
          href="/api/auth/signout"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm
                     text-white/30 hover:text-red-400 hover:bg-red-500/8 transition"
        >
          <LogOut size={14} />
          Sign Out
        </Link>
      </div>
    </aside>
  )
}
