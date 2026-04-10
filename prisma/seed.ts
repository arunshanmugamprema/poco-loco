// prisma/seed.ts
import { PrismaClient, Role } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

const SIZES   = ['XS', 'S', 'M', 'L', 'XL', '2XL']
const COLORS  = [
  { name: 'Midnight Black', hex: '#1a1a1a' },
  { name: 'Cloud White',    hex: '#f5f5f0' },
  { name: 'Desert Sand',    hex: '#c9b89a' },
  { name: 'Forest Moss',    hex: '#4a7c59' },
  { name: 'Slate Blue',     hex: '#2d4a6e' },
  { name: 'Burnt Rust',     hex: '#8b3a2a' },
]

function makeInventory(color: string, size: string, stock: number) {
  return { stock, sku: `TH-${color.replace(/\s+/g,'').toUpperCase().slice(0,4)}-${size}` }
}

async function main() {
  console.log('🌱 Seeding Poco Loco database…')

  // Admin user
  const adminHash = await bcrypt.hash('admin123', 12)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@pocoloco.com' },
    update: {},
    create: {
      email: 'admin@pocoloco.com',
      name:  'Poco Loco Admin',
      passwordHash: adminHash,
      role: Role.ADMIN,
    },
  })
  console.log('✓ Admin user created')

  // Demo customer
  const custHash = await bcrypt.hash('customer123', 12)
  await prisma.user.upsert({
    where: { email: 'demo@pocoloco.com' },
    update: {},
    create: {
      email: 'demo@pocoloco.com',
      name:  'Demo Customer',
      passwordHash: custHash,
    },
  })

  // Products
  const products = [
    {
      slug:        'essential-heavyweight-tee',
      name:        'Essential Heavyweight Tee',
      description: 'Our flagship heavyweight tee. 300 GSM ring-spun cotton with a relaxed, pre-shrunk fit that holds its shape wash after wash.',
      details:     '100% ring-spun cotton, 300 GSM. Garment dyed. Pre-shrunk. Ribbed collar. Double-needle stitching throughout.',
      category:    'essentials',
      tags:        ['bestseller', 'heavyweight', 'classic'],
      basePrice:   48,
      basePriceInr: 3999,
      isFeatured:  true,
      images: [
        'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80',
        'https://images.unsplash.com/photo-1622445275576-721325763afe?w=800&q=80',
      ],
      seoTitle:       'Essential Heavyweight Tee — ThreadHaus',
      seoDescription: 'Premium 300 GSM heavyweight t-shirt in 6 colors. Free shipping over $75.',
    },
    {
      slug:        'minimal-script-tee',
      name:        'Minimal Script Tee',
      description: 'Clean wordmark on our softest mid-weight cotton. The kind of shirt you reach for every single day.',
      details:     '100% combed cotton, 220 GSM. Enzyme washed for softness. Slim fit.',
      category:    'graphic',
      tags:        ['minimal', 'graphic', 'slim-fit'],
      basePrice:   42,
      basePriceInr: 3499,
      isFeatured:  true,
      images: [
        'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&q=80',
        'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&q=80',
      ],
      seoTitle:       'Minimal Script Tee — ThreadHaus',
      seoDescription: 'Clean wordmark graphic tee on soft 220 GSM combed cotton.',
    },
    {
      slug:        'oversized-drop-shoulder',
      name:        'Oversized Drop Shoulder',
      description: 'The boxy silhouette done right. A structured drop-shoulder tee built for layering or wearing alone.',
      details:     '100% cotton, 260 GSM. Boxy oversized fit. Dropped shoulder seam. Raw hem finish.',
      category:    'premium',
      tags:        ['oversized', 'streetwear', 'boxy'],
      basePrice:   58,
      basePriceInr: 4799,
      isFeatured:  true,
      images: [
        'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=800&q=80',
        'https://images.unsplash.com/photo-1503341338985-95ad33b40f3e?w=800&q=80',
      ],
    },
    {
      slug:        'vintage-washed-crew',
      name:        'Vintage Washed Crew',
      description: 'Looks like a thrifted treasure, feels like a luxury purchase. Acid-washed for a faded, lived-in character.',
      details:     '100% cotton, 240 GSM. Acid stone washed. Vintage fit. Slightly faded finish by design.',
      category:    'premium',
      tags:        ['vintage', 'washed', 'premium'],
      basePrice:   54,
      basePriceInr: 4499,
      isFeatured:  false,
      images: [
        'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=800&q=80',
        'https://images.unsplash.com/photo-1545830552-8dce9c829f42?w=800&q=80',
      ],
    },
    {
      slug:        'pigment-dyed-pocket-tee',
      name:        'Pigment Dyed Pocket Tee',
      description: 'Subtle chest pocket, stunning pigment dye. Each piece is slightly unique—intentional individuality.',
      details:     '100% cotton, 230 GSM. Pigment dyed (variation is part of the design). Relaxed fit. Left chest pocket.',
      category:    'essentials',
      tags:        ['pocket', 'pigment-dye', 'relaxed'],
      basePrice:   46,
      basePriceInr: 3799,
      isFeatured:  false,
      images: [
        'https://images.unsplash.com/photo-1589831377283-33cb1cc6bd5d?w=800&q=80',
        'https://images.unsplash.com/photo-1512327536842-5aa37d1ba3e3?w=800&q=80',
      ],
    },
    {
      slug:        'long-sleeve-thermal',
      name:        'Long Sleeve Thermal',
      description: 'When layering season hits. A waffle-knit long sleeve that transitions from September to March effortlessly.',
      details:     '60% cotton, 40% polyester, 280 GSM waffle knit. Slim fit. Ribbed cuffs and hem.',
      category:    'seasonal',
      tags:        ['long-sleeve', 'thermal', 'layering'],
      basePrice:   62,
      basePriceInr: 5199,
      isFeatured:  false,
      images: [
        'https://images.unsplash.com/photo-1611312449408-fcece27cdbb7?w=800&q=80',
        'https://images.unsplash.com/photo-1516762689617-e1cffcef479d?w=800&q=80',
      ],
    },
  ]

  for (const product of products) {
    const created = await prisma.product.upsert({
      where:  { slug: product.slug },
      update: {},
      create: product,
    })

    // Create variants: each color × each size
    const colorsForProduct = COLORS.slice(0, product.slug.includes('vintage') ? 3 : 6)
    for (const color of colorsForProduct) {
      for (const size of SIZES) {
        const sku = `${product.slug.slice(0, 8).toUpperCase().replace(/-/g,'')}-${color.name.replace(/\s+/g,'').toUpperCase().slice(0,4)}-${size}`
        await prisma.variant.upsert({
          where:  { sku },
          update: {},
          create: {
            productId: created.id,
            sku,
            color:    color.name,
            colorHex: color.hex,
            size,
            stock: Math.floor(Math.random() * 50) + 5,
          },
        })
      }
    }

    console.log(`✓ ${product.name}`)
  }

  // Coupons
  await prisma.coupon.upsert({
    where: { code: 'WELCOME10' },
    update: {},
    create: { code: 'WELCOME10', type: 'PERCENTAGE', value: 10, minOrderValue: 40, isActive: true },
  })
  await prisma.coupon.upsert({
    where: { code: 'FLAT20' },
    update: {},
    create: { code: 'FLAT20', type: 'FIXED', value: 20, minOrderValue: 80, isActive: true },
  })
  await prisma.coupon.upsert({
    where: { code: 'INDIA15' },
    update: {},
    create: { code: 'INDIA15', type: 'PERCENTAGE', value: 15, minOrderValue: 1500, isActive: true },
  })

  console.log('✓ Coupons seeded')
  console.log('🎉 Seeding complete!')
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
