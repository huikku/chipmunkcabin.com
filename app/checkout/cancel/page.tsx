import Link from 'next/link'
import StoreShell from '@/components/store/StoreShell'
import styles from '@/components/store/store.module.css'

export default function CheckoutCancelPage() {
  return (
    <StoreShell>
      <section className={styles.section}>
        <div className={styles.container} style={{ maxWidth: 680, textAlign: 'center' }}>
          <p className={styles.sectionEyebrow}>Checkout Paused</p>
          <h1 className={styles.sectionTitle} style={{ marginBottom: 14 }}>
            Your basket is still waiting!
          </h1>
          <p className={styles.sectionSub} style={{ margin: '0 auto 24px' }}>
            No charge was made. Your cozy picks are still saved in your Cabin Basket whenever you&apos;re ready.
          </p>
          <Link href="/#shop" className={styles.primaryBtn}>
            Return to the Shop
          </Link>
        </div>
      </section>
    </StoreShell>
  )
}
