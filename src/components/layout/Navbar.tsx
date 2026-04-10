'use client'
// src/components/layout/Navbar.tsx
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useTheme } from 'next-themes'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ShoppingBag, Search, User, Heart, Sun, Moon, Menu, X, ChevronDown
} from 'lucide-react'
import { useGuestCart, useUIStore, selectItemCount } from '@/store'
import { cn } from '@/lib/utils'

const NAV_LINKS = [
  { label: 'New',       href: '/products?sort=newest' },
  {
    label: 'Collections',
    href:  '/products',
    sub: [
      { label: 'Essentials', href: '/products?category=essentials' },
      { label: 'Graphic',    href: '/products?category=graphic'    },
      { label: 'Premium',    href: '/products?category=premium'    },
      { label: 'Seasonal',   href: '/products?category=seasonal'   },
    ],
  },
  { label: 'About',    href: '/about' },
]

export default function Navbar() {
  const { data: session } = useSession()
  const { resolvedTheme, setTheme } = useTheme()
  const { setCartOpen, setSearchOpen, mobileMenuOpen, setMobileMenu } = useUIStore()
  const itemCount = useGuestCart(selectItemCount)
  const [scrolled, setScrolled] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [activeMenu, setActiveMenu] = useState<string | null>(null)

  useEffect(() => {
    setMounted(true)
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-40 transition-all duration-300',
          scrolled
            ? 'bg-white/95 dark:bg-brand-950/95 backdrop-blur-md border-b border-black/10 dark:border-white/10'
            : 'bg-transparent'
        )}
      >
        <div className="container-wide">
          <div className="flex items-center justify-between h-16 md:h-18">

            {/* Logo */}
            <Link href="/" className="font-display text-xl tracking-[3px] uppercase font-bold">
              Poco Loco
            </Link>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-8">
              {NAV_LINKS.map(link => (
                <div key={link.label} className="relative group"
                  onMouseEnter={() => link.sub && setActiveMenu(link.label)}
                  onMouseLeave={() => setActiveMenu(null)}
                >
                  <Link
                    href={link.href}
                    className="flex items-center gap-1 text-sm font-medium tracking-wide
                               text-brand-700 dark:text-brand-300
                               hover:text-brand-900 dark:hover:text-white transition"
                  >
                    {link.label}
                    {link.sub && <ChevronDown size={12} />}
                  </Link>

                  {/* Dropdown */}
                  {link.sub && (
                    <AnimatePresence>
                      {activeMenu === link.label && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          transition={{ duration: 0.15 }}
                          className="absolute top-full left-0 mt-3 w-44 bg-white dark:bg-brand-900
                                     border border-black/10 dark:border-white/10 shadow-xl py-1"
                        >
                          {link.sub.map(sub => (
                            <Link key={sub.label} href={sub.href}
                              className="block px-4 py-2.5 text-sm text-brand-700 dark:text-brand-300
                                         hover:text-brand-900 dark:hover:text-white hover:bg-brand-50
                                         dark:hover:bg-brand-800 transition"
                            >
                              {sub.label}
                            </Link>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  )}
                </div>
              ))}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-1">
              {/* Search */}
              <button onClick={() => setSearchOpen(true)} className="btn-icon" aria-label="Search">
                <Search size={18} />
              </button>

              {/* Theme toggle */}
              {mounted && (
                <button
                  onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
                  className="btn-icon"
                  aria-label="Toggle theme"
                >
                  {resolvedTheme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                </button>
              )}

              {/* Wishlist */}
              <Link href="/wishlist" className="btn-icon" aria-label="Wishlist">
                <Heart size={18} />
              </Link>

              {/* Account */}
              <Link
                href={session ? '/account' : '/login'}
                className="btn-icon"
                aria-label="Account"
              >
                <User size={18} />
              </Link>

              {/* Cart */}
              <button
                onClick={() => setCartOpen(true)}
                className="btn-icon relative"
                aria-label="Cart"
              >
                <ShoppingBag size={18} />
                {itemCount > 0 && (
                  <motion.span
                    key={itemCount}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 bg-accent text-white text-[10px]
                               font-bold w-4 h-4 rounded-full flex items-center justify-center"
                  >
                    {itemCount > 9 ? '9+' : itemCount}
                  </motion.span>
                )}
              </button>

              {/* Mobile menu toggle */}
              <button
                onClick={() => setMobileMenu(!mobileMenuOpen)}
                className="btn-icon md:hidden ml-1"
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className="fixed inset-0 z-50 bg-white dark:bg-brand-950 pt-16 md:hidden"
          >
            <nav className="px-6 py-8 space-y-6">
              {NAV_LINKS.map(link => (
                <div key={link.label}>
                  <Link
                    href={link.href}
                    onClick={() => setMobileMenu(false)}
                    className="block font-display text-2xl"
                  >
                    {link.label}
                  </Link>
                  {link.sub && (
                    <div className="mt-2 pl-4 space-y-1">
                      {link.sub.map(sub => (
                        <Link key={sub.label} href={sub.href}
                          onClick={() => setMobileMenu(false)}
                          className="block text-sm text-brand-500 py-1"
                        >
                          {sub.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Spacer */}
      <div className="h-16 md:h-18" />
    </>
  )
}
