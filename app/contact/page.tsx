import StoreShell from '@/components/store/StoreShell'
import styles from '@/components/store/store.module.css'

export default function ContactPage() {
  return (
    <StoreShell>
      <article className={styles.proseWrap}>
        <p className={styles.sectionEyebrow}>Say Hello</p>
        <h1>Contact Chipmunk Cabin</h1>
        <p>
          Questions about an order, sizing, or a custom design idea for Maple and Nick? Send us a note and we will get back to you within two business days.
        </p>
        <p>
          <strong>Email:</strong> hello@chipmunk-cabin.com
        </p>
      </article>
    </StoreShell>
  )
}
