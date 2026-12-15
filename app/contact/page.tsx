import type { Metadata } from 'next'
import ContactForm from '@/components/store/ContactForm'
import StoreShell from '@/components/store/StoreShell'
import styles from '@/components/store/store.module.css'

export const metadata: Metadata = {
  title: 'Contact & Support',
  description:
    'Get help with a Chipmunk Cabin order, sizing, shipping, or share a merch idea with our Vermont porch team.',
  alternates: { canonical: '/contact/' },
}

export default function ContactPage() {
  return (
    <StoreShell>
      <article className={styles.proseWrap}>
        <p className={styles.sectionEyebrow}>Say Hello · Support</p>
        <h1>Contact Chipmunk Cabin</h1>
        <p>
          Questions about an order, sizing, shipping, or a merch idea for Maple and Nick? Drop us a note below — our support team checks the inbox daily and replies within 1–2 business days.
        </p>

        <ContactForm />

        <p style={{ fontSize: '0.92rem', color: 'var(--ink-muted)' }}>
          Prefer email? You can also reach us at{' '}
          <a href="mailto:hello@chipmunk-cabin.com">hello@chipmunk-cabin.com</a>.
        </p>
      </article>
    </StoreShell>
  )
}
