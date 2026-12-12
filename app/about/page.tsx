import Link from 'next/link'
import StoreShell from '@/components/store/StoreShell'
import styles from '@/components/store/store.module.css'

export default function AboutPage() {
  return (
    <StoreShell>
      <article className={styles.proseWrap}>
        <p className={styles.sectionEyebrow}>Our Story</p>
        <h1>A quiet Vermont porch and a very busy snack bar.</h1>
        <p>
          Chipmunk Cabin started with a handful of black oil sunflower seeds, a wooden porch step in Vermont, and a wireless microphone placed right beside the bowl. Before long, Maple, Nick (with the unmistakable little nick in his right ear), Barnaby, Pippin, and Clover became daily regulars.
        </p>
        <p>
          Every clip you see on TikTok, YouTube Shorts, Instagram, and Facebook is 100% real footage filmed on our porch — crisp crunching ASMR, tiny ladder climbs, and Olympic-level cheek stuffing.
        </p>
        <h2>Why we opened the shop</h2>
        <p>
          Viewers kept asking for the Chipmunk Cabin mugs and cozy woodland gear spotted in the videos. We partnered with Printful so every mug, soft organic tee, crewneck, tote, and sticker pack is printed to order with zero overproduction.
        </p>
        <p style={{ marginTop: 28 }}>
          <Link href="/#shop" className={styles.primaryBtn}>
            Explore the Collection
          </Link>
        </p>
      </article>
    </StoreShell>
  )
}
