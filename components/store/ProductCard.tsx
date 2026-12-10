import Link from 'next/link'
import { formatPrice, type Product } from '@/lib/catalog'
import styles from './store.module.css'

export default function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/shop/${product.slug}/`} className={styles.card}>
      <div className={styles.cardMedia}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.images[0].src}
          alt={product.images[0].alt}
          loading="lazy"
        />
        {product.badge && (
          <span className={styles.cardBadge}>{product.badge}</span>
        )}
      </div>

      <div className={styles.cardBody}>
        <div className={styles.cardMetaRow}>
          <span>{product.category}</span>
          <span>{product.blank_name}</span>
        </div>
        <h3 className={styles.cardTitle}>{product.name}</h3>
        <p className={styles.cardTagline}>{product.tagline}</p>

        <div className={styles.cardFoot}>
          <span className={styles.cardPrice}>
            {formatPrice(product.price_cents)}
          </span>
          <span className={styles.cardColor}>
            <span
              className={styles.swatch}
              style={{ background: product.color.hex }}
            />
            {product.color.name}
          </span>
        </div>
      </div>
    </Link>
  )
}
