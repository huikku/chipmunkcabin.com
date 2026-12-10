import StoreShell from '@/components/store/StoreShell'
import styles from '@/components/store/store.module.css'

export default function PrivacyPage() {
  return (
    <StoreShell>
      <article className={styles.proseWrap}>
        <p className={styles.sectionEyebrow}>Legal</p>
        <h1>Privacy Policy</h1>
        <p>
          Chipmunk Cabin (Alienrobot LLC) collects only the information needed to process your order, fulfill shipping via Printful, and send optional Porch Notes updates when you subscribe.
        </p>
        <p>
          Payments are processed securely by Stripe; we never see or store your card details. We never sell your personal information.
        </p>
      </article>
    </StoreShell>
  )
}
