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
