import Link from 'next/link'
import ShopGrid from '@/components/store/ShopGrid'
import SignupForm from '@/components/store/SignupForm'
import SocialLinks from '@/components/store/SocialLinks'
import { DottedPeanutTrail, WoodlandWave } from '@/components/store/StorybookDecor'
import StoreShell from '@/components/store/StoreShell'
import styles from '@/components/store/store.module.css'
import { collection } from '@/lib/catalog'

const homeJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://chipmunk-cabin.com/#organization',
      name: 'Chipmunk Cabin',
      url: 'https://chipmunk-cabin.com/',
      logo: {
        '@type': 'ImageObject',
        url: 'https://chipmunk-cabin.com/brand/badge.png',
      },
      sameAs: [
        'https://www.tiktok.com/@chipmunkcabin',
        'https://www.youtube.com/@chipmunkcabin',
        'https://www.instagram.com/chipmunkcabin',
        'https://www.facebook.com/profile.php?id=61558145392295',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': 'https://chipmunk-cabin.com/#website',
      url: 'https://chipmunk-cabin.com/',
      name: 'Chipmunk Cabin',
      description:
        'Cozy Vermont woodland apparel, mugs, hats, patches, and stickers inspired by the real chipmunks of Chipmunk Cabin.',
      publisher: {
        '@id': 'https://chipmunk-cabin.com/#organization',
      },
    },
  ],
}

export default function HomePage() {
  return (
    <StoreShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }}
      />
      {/* Storybook Hero */}
      <section className={styles.hero}>
        <div className={styles.container}>
          <div className={styles.heroBookSpread}>
            <div className={styles.heroCopyCol}>
              <span className={styles.heroRibbon}>
                ★ Chapter 01 · Vermont Porch Shop
              </span>
              <h1 className={styles.heroTitle}>
                Cozy goods from{' '}
                <span className={styles.heroTitleHighlight}>
                  Chipmunk Cabin!
                </span>
              </h1>
              <p className={styles.heroBlurb}>
                Garment-dyed Vermont tees, cozy crewnecks, camp &amp; ceramic mugs, embroidered beanies, dad caps, and patches inspired by Maple, Nick, and the real chipmunks who run our porch.
              </p>

              <div className={styles.heroActions}>
                <a href="#shop" className={styles.primaryBtn}>
                  Explore the Shop
                </a>
                <a href="#cast" className={styles.secondaryBtn}>
                  Meet Maple &amp; Nick
                </a>
              </div>

              <div className={styles.heroStampRow}>
                <span className={styles.heroStamp}>Printed fresh by Printful</span>
                <span className={styles.heroStamp}>100% real porch crew</span>
                <span className={styles.heroStamp}>Funds the peanut jar</span>
              </div>
            </div>

            <div className={styles.heroStage}>
              <div className={styles.heroPanoramaFrame}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/storybook/cabin-panorama.jpg"
                  alt="Watercolor storybook illustration of the Vermont Chipmunk Cabin porch with chipmunks scampering along the railing"
                />
              </div>

              <div className={styles.heroFloatingRow}>
                <div className={styles.heroMiniPolaroid}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/photos/raw_mug.jpg"
                    alt="Real chipmunk snacking from a Chipmunk Cabin mug"
                  />
                  <p className={styles.heroMiniCaption}>
                    Maple testing the morning mug!
                  </p>
                </div>

                <div className={styles.heroTeacupCard}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/storybook/teacup.png"
                    alt="Illustrated chipmunk peeking out of a cozy camp mug"
                    className={`${styles.spotArt} ${styles.heroTeacupArt}`}
                  />
                  <div>
                    <div className={styles.handNote}>Porch Approved!</div>
                    <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: 'var(--ink-muted)', fontWeight: 600 }}>
                      Warm mornings, full cheeks &amp; zero warehouse waste.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Walking Chipmunk Peanut Trail Divider */}
      <div className={styles.trailBand}>
        <div className={styles.trailInner}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/storybook/walking.png"
            alt="Storybook chipmunk happily trotting with a giant peanut"
            className={`${styles.spotArt} ${styles.walkingChipmunk}`}
          />
          <div style={{ flex: 1 }}>
            <div className={styles.handNote} style={{ textAlign: 'center', marginBottom: -8 }}>
              follow the peanut trail to the shop ↓
            </div>
            <DottedPeanutTrail />
          </div>
        </div>
      </div>

      {/* Interactive Shop Grid */}
      <ShopGrid />

      <WoodlandWave fill="#f3ead8" />

      {/* Hundred-Acre-Wood Storybook Trail — How It's Made */}
      <section className={`${styles.section} ${styles.sectionWarm}`}>
        <div className={styles.container}>
          <div className={styles.sectionHead}>
            <div className={styles.sectionHeadWithSpot}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/storybook/acorn-duo.png"
                alt="Two storybook chipmunks stacking acorns and sunflower seeds"
                className={`${styles.spotArt} ${styles.acornDuoSpot}`}
              />
              <div>
                <p className={styles.sectionEyebrow}>How the cabin works</p>
                <h2 className={styles.sectionTitle}>From our porch to yours</h2>
              </div>
            </div>
          </div>

          <div className={styles.storybookStepsWrap}>
            <div className={styles.steps}>
              <div className={styles.stepCard}>
                <div className={styles.stepNum}>1</div>
                <h3 className={styles.stepTitle}>Drawn from real adventures</h3>
                <p className={styles.stepBody}>
                  Every illustration starts with the real Vermont chipmunks on our porch — Maple&apos;s morning visits, Nick&apos;s ear nick, and Olympic cheek-stuffing.
                </p>
              </div>
              <div className={styles.stepCard}>
                <div className={styles.stepNum}>2</div>
                <h3 className={styles.stepTitle}>Printed fresh by Printful</h3>
                <p className={styles.stepBody}>
                  No dusty warehouse piles. Your mug, tee, crewneck, or sticker pack is printed right after you order and arrives in 3–7 business days.
                </p>
              </div>
              <div className={styles.stepCard}>
                <div className={styles.stepNum}>3</div>
                <h3 className={styles.stepTitle}>Keeps the peanut jars full</h3>
                <p className={styles.stepBody}>
                  Every order supports our daily Chipmunk Cabin videos, wireless-mic ASMR crunch sessions, and plenty of unsalted peanuts &amp; sunflower seeds.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <WoodlandWave fill="#f3ead8" flip />

      {/* Meet the Cabin Crew — Scrapbook Polaroids */}
      <section id="cast" className={styles.section}>
        <div className={styles.container}>
          <div className={styles.sectionHead}>
            <div>
              <p className={styles.sectionEyebrow}>The stars of the videos</p>
              <h2 className={styles.sectionTitle}>Meet the Cabin Crew</h2>
              <p className={styles.sectionSub}>
                Came over from TikTok, YouTube Shorts, Instagram, or Facebook? Say hi to the tiny neighbors who inspired every piece in the shop.
              </p>
              <SocialLinks variant="pills" />
            </div>
            <Link href="/about/" className={styles.secondaryBtn}>
              Read Our Story
            </Link>
          </div>

          <div className={styles.castGrid}>
            {collection.cast.map((member) => (
              <article key={member.name} className={styles.castCard}>
                <span className={styles.castTape} aria-hidden="true" />
                <div className={styles.castPhoto}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={member.photo} alt={member.name} loading="lazy" />
                </div>
                <div className={styles.castBody}>
                  <h3 className={styles.castName}>{member.name}</h3>
                  <div className={styles.castRole}>{member.role}</div>
                  <p className={styles.castBio}>{member.bio}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Porch Notes Mailbox Newsletter */}
      <section className={styles.section} style={{ paddingTop: 12 }}>
        <div className={styles.container}>
          <div className={styles.newsletterCard}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/storybook/mailbox.png"
              alt="Storybook chipmunk perched on a tiny wooden mailbox holding a letter"
              className={`${styles.spotArt} ${styles.mailboxArt}`}
            />
            <div>
              <p className={styles.newsletterEyebrow}>Porch Notes</p>
              <h2 className={styles.newsletterTitle}>
                Get little letters when new goodies drop!
              </h2>
              <p className={styles.newsletterCopy}>
                New seasonal mugs, cozy tees, and sticker packs announced here first — never spammy, just cheerful notes from Vermont.
              </p>
            </div>
            <SignupForm />
          </div>
        </div>
      </section>
    </StoreShell>
  )
}
