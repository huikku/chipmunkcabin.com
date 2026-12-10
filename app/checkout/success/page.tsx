'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import StoreShell from '@/components/store/StoreShell'
import styles from '@/components/store/store.module.css'
import { cart } from '@/lib/cart-store'

export default function CheckoutSuccessPage() {
  useEffect(() => {
    cart.clear()
  }, [])

  return (
    <StoreShell>
      <section className={styles.section}>
        <div className={styles.container} style={{ maxWidth: 680, textAlign: 'center' }}>
          <p className={styles.sectionEyebrow}>Order Confirmed</p>
          <h1 className={styles.sectionTitle} style={{ marginBottom: 14 }}>
            Thank you from Chipmunk Cabin!
          </h1>
          <p className={styles.sectionSub} style={{ margin: '0 auto 24px' }}>
            Your order is headed straight to Printful to be printed or embroidered fresh in Vermont style. Watch your inbox for a receipt and tracking link (typically ships in 3–7 business days).
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/#shop" className={styles.primaryBtn}>
              Back to the Shop
            </Link>
            <Link href="/#cast" className={styles.secondaryBtn}>
              Meet Maple &amp; Nick
            </Link>
          </div>
        </div>
      </section>
    </StoreShell>
  )
}
