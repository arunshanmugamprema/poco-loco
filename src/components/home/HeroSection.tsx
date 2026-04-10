'use client'
// src/components/home/HeroSection.tsx
import { useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=1200&q=90',
  'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=1200&q=90',
  'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=1200&q=90',
]

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
}

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
}

export default function HeroSection() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '20%'])
  const opacity = useTransform(scrollYProgress, [0, 0.6], [1, 0])

  return (
    <section ref={ref} className="relative min-h-[92vh] flex items-center overflow-hidden">

      {/* Parallax background */}
      <motion.div className="absolute inset-0" style={{ y: imageY }}>
        <Image
          src={HERO_IMAGES[0]}
          alt="ThreadHaus hero"
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
      </motion.div>

      {/* Content */}
      <motion.div
        style={{ opacity }}
        className="relative container-wide z-10 py-24"
      >
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="max-w-xl"
        >
          <motion.p variants={fadeUp}
            className="text-xs font-medium uppercase tracking-[4px] text-white/60 mb-6"
          >
            New Collection — 2024
          </motion.p>

          <motion.h1 variants={fadeUp}
            className="font-display text-5xl md:text-7xl text-white leading-[1.05] mb-6"
          >
            Wear What<br />
            <em>Lasts.</em>
          </motion.h1>

          <motion.p variants={fadeUp}
            className="text-base md:text-lg text-white/70 leading-relaxed mb-10 max-w-sm"
          >
            Premium heavyweight cotton. Minimal design. Built to be your
            favourite shirt for the next decade.
          </motion.p>

          <motion.div variants={fadeUp} className="flex flex-wrap gap-4">
            <Link href="/products" className="btn-primary">
              Shop Collection
              <ArrowRight size={16} />
            </Link>
            <Link href="/products?category=essentials"
              className="btn border border-white/40 text-white px-8 py-3.5
                         hover:bg-white hover:text-brand-900 transition">
              Essentials
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div variants={fadeUp}
            className="flex gap-8 mt-14 pt-10 border-t border-white/15"
          >
            {[
              { value: '300 GSM', label: 'Heavyweight cotton' },
              { value: '6+',      label: 'Signature colors' },
              { value: '100%',    label: 'Ring-spun quality' },
            ].map(({ value, label }) => (
              <div key={label}>
                <p className="text-2xl font-display font-semibold text-white">{value}</p>
                <p className="text-xs text-white/50 mt-0.5">{label}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        style={{ opacity }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        animate={{ y: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
      >
        <div className="w-px h-12 bg-white/30" />
        <p className="text-[10px] tracking-widest text-white/40 uppercase">Scroll</p>
      </motion.div>
    </section>
  )
}
