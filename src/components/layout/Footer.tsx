// src/components/layout/Footer.tsx
import Link from 'next/link'

const LINKS = {
  Shop: [
    { label: 'All Products',  href: '/products' },
    { label: 'Essentials',    href: '/products?category=essentials' },
    { label: 'Premium',       href: '/products?category=premium' },
    { label: 'New Arrivals',  href: '/products?sort=newest' },
  ],
  Help: [
    { label: 'Size Guide',    href: '/size-guide' },
    { label: 'Shipping Info', href: '/shipping' },
    { label: 'Returns',       href: '/returns' },
    { label: 'Track Order',   href: '/account/orders' },
  ],
  Company: [
    { label: 'About Us',      href: '/about' },
    { label: 'Sustainability', href: '/sustainability' },
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms',         href: '/terms' },
  ],
}

export default function Footer() {
  return (
    <footer className="bg-brand-900 text-white">
      <div className="container-wide py-16 md:py-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-16">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <p className="font-display text-2xl tracking-widest mb-4">Poco Loco</p>
            <p className="text-white/40 text-sm leading-relaxed max-w-xs">
              Premium heavyweight t-shirts. Designed to last. Made for people who care about
              what they put on their body.
            </p>
            <div className="flex gap-4 mt-6">
              {['Instagram', 'Twitter', 'Pinterest'].map(s => (
                <a key={s} href={`https://${s.toLowerCase()}.com`} target="_blank" rel="noopener"
                  className="text-xs text-white/30 hover:text-white transition">{s}</a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(LINKS).map(([section, links]) => (
            <div key={section}>
              <p className="text-xs font-semibold uppercase tracking-widest text-white/30 mb-4">
                {section}
              </p>
              <ul className="space-y-2.5">
                {links.map(link => (
                  <li key={link.label}>
                    <Link href={link.href}
                      className="text-sm text-white/60 hover:text-white transition">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row
                        items-center justify-between gap-4 text-xs text-white/30">
          <p>© {new Date().getFullYear()} Poco Loco. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>🔒 SSL Secure</span>
            <span>Stripe · Razorpay</span>
            <span>Ships globally</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
