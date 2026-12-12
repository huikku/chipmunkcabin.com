'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { cart, useCart } from '@/lib/cart-store'
import CartDrawer from './CartDrawer'
import SocialLinks from './SocialLinks'
import styles from './store.module.css'

export default function StoreShell({ children }: { children: ReactNode }) {
  const lines = useCart()
  const count = lines.reduce((sum, l) => sum + l.qty, 0)

  return (
    <div className={styles.store}>
      <div className={styles.announce}>
        <strong>Free US shipping on orders $65+</strong> · Printed to order by Printful · Made for cozy Vermont mornings
      </div>

      <header className={styles.header}>
        <div className={styles.headerInner}>
          <nav className={styles.nav} aria-label="Main navigation">
            <Link href="/#shop">Shop</Link>
            <Link href="/#cast">Meet the Cast</Link>
            <Link href="/about/">Our Story</Link>
          </nav>

          <Link href="/" className={styles.brandLink} aria-label="Chipmunk Cabin home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/badge.png"
              alt=""
              className={styles.brandBadge}
            />
            <span className={styles.brandWordmark}>Chipmunk Cabin</span>
          </Link>

          <div className={styles.headerRight}>
            <SocialLinks variant="header" />
            <button
              type="button"
              className={styles.cartButton}
              onClick={() => cart.setOpen(true)}
            >
              Cart <span className={styles.cartCount}>{count}</span>
            </button>
          </div>
        </div>
      </header>

      <main className={styles.main}>{children}</main>

      <footer className={styles.footer}>
        <div className={styles.container}>
          <div className={styles.footerGrid}>
            <div>
              <div className={styles.footerBrand}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/brand/badge.png"
                  alt="Chipmunk Cabin badge"
                  className={styles.brandBadge}
                />
                <span
                  style={{
                    fontFamily: 'var(--font-serif), Georgia, serif',
                    fontSize: '1.25rem',
                    fontWeight: 700,
                    color: '#faf6ee',
                  }}
                >
                  Chipmunk Cabin
                </span>
              </div>
              <p style={{ margin: '0 0 16px', maxWidth: 320, fontSize: '0.9rem' }}>
                Cozy woodland goods inspired by Maple, Nick, and the real chipmunks who visit our Vermont porch every morning.
              </p>
              <SocialLinks variant="footer" />
            </div>

            <div>
              <h3 className={styles.footerHeading}>Shop &amp; Watch</h3>
              <ul className={styles.footerList}>
                <li><Link href="/#shop">All Goods</Link></li>
                <li><Link href="/#cast">Meet the Chipmunks</Link></li>
                <li><Link href="/about/">Our Vermont Porch</Link></li>
                <li><a href="https://www.tiktok.com/@chipmunkcabin" target="_blank" rel="noreferrer">TikTok</a></li>
                <li><a href="https://www.youtube.com/@chipmunkcabin" target="_blank" rel="noreferrer">YouTube</a></li>
                <li><a href="https://www.instagram.com/chipmunkcabin" target="_blank" rel="noreferrer">Instagram</a></li>
                <li><a href="https://www.facebook.com/profile.php?id=61558145392295" target="_blank" rel="noreferrer">Facebook</a></li>
              </ul>
            </div>

            <div>
              <h3 className={styles.footerHeading}>Store Info</h3>
              <ul className={styles.footerList}>
                <li><Link href="/returns/">Shipping &amp; Returns</Link></li>
                <li><Link href="/contact/">Contact Us</Link></li>
                <li><Link href="/privacy/">Privacy Policy</Link></li>
                <li><Link href="/terms/">Terms of Service</Link></li>
              </ul>
            </div>
          </div>

          <div className={styles.footerBottom}>
            <span>© 2026 Chipmunk Cabin · Alienrobot LLC</span>
            <span>Printed on demand via Printful · Secure Stripe Checkout</span>
          </div>
        </div>
      </footer>

      <CartDrawer />
    </div>
  )
}
