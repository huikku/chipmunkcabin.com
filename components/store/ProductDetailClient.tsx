'use client'

import { useEffect, useState } from 'react'
import { trackEvent } from '@/lib/analytics'
import { collection, formatPrice, priceForSize, type Product } from '@/lib/catalog'
import { cart } from '@/lib/cart-store'
import styles from './store.module.css'

export default function ProductDetailClient({ product }: { product: Product }) {
  const [photoIdx, setPhotoIdx] = useState(0)
  const [size, setSize] = useState<string>(
    product.sizes.length === 1 ? product.sizes[0] : product.sizes[0],
  )
  const activePriceCents = priceForSize(product, size)

  useEffect(() => {
    trackEvent({
      event: 'product_view',
      slug: product.slug,
      name: product.name,
      price_cents: product.price_cents,
    })
  }, [product.slug, product.name, product.price_cents])

  return (
    <div className={styles.pdpGrid}>
      <div>
        <div className={styles.galleryMain}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.images[photoIdx].src}
            alt={product.images[photoIdx].alt}
          />
        </div>

        {product.images.length > 1 && (
          <div className={styles.galleryThumbs}>
            {product.images.map((img, i) => (
              <button
                key={img.src}
                type="button"
                className={`${styles.thumbBtn} ${
                  photoIdx === i ? styles.thumbBtnActive : ''
                }`}
                onClick={() => setPhotoIdx(i)}
                aria-label={`View image ${i + 1}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.src} alt={img.alt} />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className={styles.pdpInfo}>
        <div>
          <p className={styles.sectionEyebrow}>
            {product.category} · {product.blank_name}
          </p>
          <h1 className={styles.pdpTitle}>{product.name}</h1>
        </div>

        <div className={styles.pdpPrice}>{formatPrice(activePriceCents)}</div>

        <p className={styles.pdpDesc}>{product.description}</p>

        <div>
          <div className={styles.fieldLabel}>
            <strong>Color</strong>
            <span className={styles.cardColor}>
              <span
                className={styles.swatch}
                style={{ background: product.color.hex }}
              />
              {product.color.name}
            </span>
          </div>
        </div>

        <div>
          <div className={styles.fieldLabel}>
            <strong>{product.size_label}</strong>
            <span>{product.size_note}</span>
          </div>
          <div className={styles.sizes} role="radiogroup" aria-label={product.size_label}>
            {product.sizes.map((s) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={size === s}
                className={`${styles.sizeBtn} ${
                  size === s ? styles.sizeBtnActive : ''
                }`}
                onClick={() => setSize(s)}
              >
                {product.variant_prices_cents && s in product.variant_prices_cents
                  ? `${s} · ${formatPrice(product.variant_prices_cents[s])}`
                  : s}
              </button>
            ))}
          </div>
        </div>

        <div>
          <button
            type="button"
            className={styles.buyButton}
            onClick={() => {
              trackEvent({
                event: 'add_to_cart',
                slug: product.slug,
                name: product.name,
                size,
                quantity: 1,
                price_cents: activePriceCents,
              })
              cart.add({
                collection: collection.slug,
                slug: product.slug,
                size,
              })
            }}
          >
            Add to Basket — {formatPrice(activePriceCents)}
          </button>
          <p className={styles.buyNote}>
            Printed to order by Printful · Ships in 3–7 business days · Free US shipping over $65
          </p>
        </div>

        <ul className={styles.detailsList}>
          {product.details.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
