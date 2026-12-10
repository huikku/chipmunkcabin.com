import StoreShell from '@/components/store/StoreShell'
import styles from '@/components/store/store.module.css'

export default function TermsPage() {
  return (
    <StoreShell>
      <article className={styles.proseWrap}>
        <p className={styles.sectionEyebrow}>Legal</p>
        <h1>Terms of Service</h1>
        <p>
          By ordering from Chipmunk Cabin (Alienrobot LLC), you agree to our made-to-order fulfillment timelines and return policy. All artwork, photography, and Chipmunk Cabin branding remain the property of Alienrobot LLC.
        </p>
      </article>
    </StoreShell>
  )
}
