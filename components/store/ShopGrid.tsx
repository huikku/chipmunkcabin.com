'use client'

import { useState } from 'react'
import { categories, collection } from '@/lib/catalog'
import ProductCard from './ProductCard'
import styles from './store.module.css'

export default function ShopGrid() {
  const [active, setActive] = useState('All')

  const visible =
    active === 'All'
      ? collection.products
      : collection.products.filter((p) => p.category === active)

  return (
    <section id="shop" className={styles.section} style={{ paddingTop: 28 }}>
      <div className={styles.container}>
        <div className={styles.sectionHead}>
          <div>
            <p className={styles.sectionEyebrow}>{collection.season}</p>
            <h2 className={styles.sectionTitle}>Woodland Goods &amp; Mugs</h2>
            <p className={styles.sectionSub}>
              Pick your favorites — every mug, tee, crewneck, and sticker pack is printed to order with Printful.
            </p>
          </div>

          <div className={styles.filterRow} role="tablist" aria-label="Filter products by category">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active === cat}
                className={`${styles.filterBtn} ${
                  active === cat ? styles.filterBtnActive : ''
                }`}
                onClick={() => setActive(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.grid}>
          {visible.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </div>
    </section>
  )
}
