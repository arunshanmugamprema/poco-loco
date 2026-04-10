'use client'
// src/components/home/CategoryGrid.tsx
import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'

const CATEGORIES = [
  {
    name:  'Essentials',
    desc:  'Daily drivers. Forever classics.',
    href:  '/products?category=essentials',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80',
    span:  'md:col-span-2',
  },
  {
    name:  'Graphic',
    desc:  'Statement pieces.',
    href:  '/products?category=graphic',
    image: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600&q=80',
    span:  '',
  },
  {
    name:  'Premium',
    desc:  'Elevated construction.',
    href:  '/products?category=premium',
    image: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=600&q=80',
    span:  '',
  },
  {
    name:  'Seasonal',
    desc:  'Built for the moment.',
    href:  '/products?category=seasonal',
    image: 'https://images.unsplash.com/photo-1611312449408-fcece27cdbb7?w=600&q=80',
    span:  '',
  },
]

export default function CategoryGrid() {
  return (
    <section className="section container-wide">
      <div className="flex items-end justify-between mb-10">
        <div>
          <p className="text-xs tracking-widest uppercase text-brand-500 mb-2">Shop By</p>
          <h2 className="font-display text-4xl">Collections</h2>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        {CATEGORIES.map((cat, i) => (
          <motion.div
            key={cat.name}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.5 }}
            className={cat.span}
          >
            <Link href={cat.href} className="group relative block aspect-[4/5] overflow-hidden">
              <Image
                src={cat.image}
                alt={cat.name}
                fill
                sizes="(max-width:768px) 50vw, 25vw"
                className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              <div className="absolute bottom-0 left-0 p-5">
                <h3 className="font-display text-xl text-white mb-0.5">{cat.name}</h3>
                <p className="text-xs text-white/60">{cat.desc}</p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
