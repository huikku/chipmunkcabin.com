import Link from 'next/link'
import { notFound } from 'next/navigation'
import ProductCard from '@/components/store/ProductCard'
import ProductDetailClient from '@/components/store/ProductDetailClient'
import StoreShell from '@/components/store/StoreShell'
import styles from '@/components/store/store.module.css'
import { collection, findProduct } from '@/lib/catalog'

export function generateStaticParams() {
  return collection.products.map((p) => ({ slug: p.slug }))
}

export default function ProductPage({ params }: { params: { slug: string } }) {
  const product = findProduct(params.slug)
  if (!product) notFound()

  const related = collection.products
    .filter((p) => p.slug !== product.slug)
    .slice(0, 3)

  return (
    <StoreShell>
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
