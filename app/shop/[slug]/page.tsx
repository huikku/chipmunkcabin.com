import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import ProductCard from '@/components/store/ProductCard'
import ProductDetailClient from '@/components/store/ProductDetailClient'
import StoreShell from '@/components/store/StoreShell'
import styles from '@/components/store/store.module.css'
import { collection, findProduct } from '@/lib/catalog'

const SITE_URL = 'https://chipmunk-cabin.com'

export function generateStaticParams() {
  return collection.products.map((p) => ({ slug: p.slug }))
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const product = findProduct(params.slug)
  if (!product) return {}

  const canonicalPath = `/shop/${product.slug}/`
  const canonicalUrl = `${SITE_URL}${canonicalPath}`
  const primaryImage = product.images[0]?.src ?? '/storybook/cabin-panorama.jpg'
  const primaryAlt = product.images[0]?.alt ?? product.name
  const description = product.description
  const priceDollars = (product.price_cents / 100).toFixed(2)

  return {
    title: product.name,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: 'website',
      siteName: 'Chipmunk Cabin',
      url: canonicalUrl,
      title: `${product.name} | Chipmunk Cabin`,
      description,
      images: [
        {
          url: primaryImage,
          alt: primaryAlt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${product.name} | Chipmunk Cabin`,
      description,
      images: [primaryImage],
    },
    other: {
      'product:price:amount': priceDollars,
      'product:price:currency': 'USD',
      'product:availability': 'in stock',
    },
  }
}

export default function ProductPage({ params }: { params: { slug: string } }) {
  const product = findProduct(params.slug)
  if (!product) notFound()

  const related = collection.products
    .filter((p) => p.slug !== product.slug)
    .slice(0, 3)

  const productUrl = `${SITE_URL}/shop/${product.slug}/`
  const priceDollars = (product.price_cents / 100).toFixed(2)
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    sku: product.slug,
    image: product.images.map((img) => `${SITE_URL}${img.src}`),
    brand: {
      '@type': 'Brand',
      name: 'Chipmunk Cabin',
    },
    offers: {
      '@type': 'Offer',
      url: productUrl,
      priceCurrency: 'USD',
      price: priceDollars,
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@type': 'Organization',
        name: 'Chipmunk Cabin',
      },
    },
  }

  return (
    <StoreShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <section className={styles.section} style={{ paddingTop: 32 }}>
        <div className={styles.container}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href="/#shop">Shop</Link>
            <span>/</span>
            <span>{product.name}</span>
          </nav>

          <ProductDetailClient product={product} />
        </div>
      </section>

      <section className={`${styles.section} ${styles.sectionWarm}`}>
        <div className={styles.container}>
          <div className={styles.sectionHead}>
            <div>
              <p className={styles.sectionEyebrow}>Keep Browsing</p>
              <h2 className={styles.sectionTitle}>More from the Cabin</h2>
            </div>
            <Link href="/#shop" className={styles.secondaryBtn}>
              View All Goods
            </Link>
          </div>
          <div className={styles.grid}>
            {related.map((item) => (
              <ProductCard key={item.slug} product={item} />
            ))}
          </div>
        </div>
      </section>
    </StoreShell>
  )
}
