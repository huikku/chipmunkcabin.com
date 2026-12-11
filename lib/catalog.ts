import collectionData from '@/catalog/collection.json'

export interface ProductImage {
  src: string
  alt: string
}

export interface Product {
  slug: string
  name: string
  category: string
  badge?: string
  tagline: string
  description: string
  price_cents: number
  variant_prices_cents?: Record<string, number>
  color: { name: string; hex: string }
  size_label: string
  size_note: string
  sizes: string[]
  printful_product_id: number
  blank_name: string
  details: string[]
  images: ProductImage[]
}

export interface CastMember {
  name: string
  role: string
  bio: string
  photo: string
}

export interface Collection {
  slug: string
  season: string
  edition: string
  title: string
  blurb: string
  products: Product[]
  cast: CastMember[]
}

export const collection: Collection = collectionData as Collection

export const categories: string[] = [
  'All',
  ...Array.from(new Set(collection.products.map((p) => p.category))),
]

export function findProduct(slug: string): Product | null {
  return collection.products.find((p) => p.slug === slug) ?? null
}

export function formatPrice(cents: number): string {
  return '$' + (cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)
}

export function priceForSize(product: Product, size?: string): number {
  if (size && product.variant_prices_cents && size in product.variant_prices_cents) {
    return product.variant_prices_cents[size]
  }
  return product.price_cents
}

export function formatCardPrice(product: Product): string {
  if (!product.variant_prices_cents) return formatPrice(product.price_cents)
  const vals = Object.values(product.variant_prices_cents)
  if (!vals.length) return formatPrice(product.price_cents)
  const min = Math.min(...vals)
  const max = Math.max(...vals)
  return min === max ? formatPrice(min) : `${formatPrice(min)}–${formatPrice(max)}`
}
