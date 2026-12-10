import StoreShell from '@/components/store/StoreShell'
import styles from '@/components/store/store.module.css'

export default function ReturnsPage() {
  return (
    <StoreShell>
      <article className={styles.proseWrap}>
        <p className={styles.sectionEyebrow}>Store Policies</p>
        <h1>Shipping &amp; Returns</h1>
        <h2>Made-to-Order Fulfillment</h2>
        <p>
          Every Chipmunk Cabin item is printed on demand by Printful after you place your order. Most orders print within 2–4 business days and arrive within 3–7 business days inside the US.
        </p>
        <h2>Damaged or Misprinted Items</h2>
        <p>
          If your mug arrives chipped, your print has a flaw, or you received the wrong item, reach out within 30 days of delivery with a photo and your order number. We will replace it or refund you promptly at no cost.
        </p>
        <h2>Size Exchanges</h2>
        <p>
          Because each garment is printed specially for you, please check the fit notes before ordering. If you ever run into an issue, contact us and we will do our best to help.
        </p>
      </article>
    </StoreShell>
  )
}
