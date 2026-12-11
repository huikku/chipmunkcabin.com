'use client'

import { useEffect, useState } from 'react'
import { findProduct, formatPrice, priceForSize } from '@/lib/catalog'
import { cart, useCart, useCartOpen } from '@/lib/cart-store'
import { startCheckout } from '@/lib/checkout'
import styles from './store.module.css'

const FREE_SHIPPING_CENTS = 6500

export default function CartDrawer() {
  const open = useCartOpen()
  const lines = useCart()
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [promoCode, setPromoCode] = useState('')
  const [appliedCode, setAppliedCode] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cart.setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  if (!open) return null

  const rows = lines.flatMap((line) => {
    const product = findProduct(line.slug)
    return product ? [{ line, product }] : []
  })

  const subtotal = rows.reduce(
    (sum, r) => sum + priceForSize(r.product, r.line.size) * r.line.qty,
    0,
  )
  const remaining = Math.max(0, FREE_SHIPPING_CENTS - subtotal)

  async function handleCheckout() {
    if (rows.length === 0) return
    setBusy(true)
    setNotice(null)
    const result = await startCheckout(
      rows[0].line.collection,
      rows.map(({ line, product }) => ({
        product: product.slug,
        color: product.color.name,
        size: line.size,
        qty: line.qty,
      })),
      (appliedCode || promoCode).trim() || undefined,
    )
    if (result.ok) {
      window.location.assign(result.url)
      return
    }
    setNotice(result.message)
    setBusy(false)
  }

  return (
    <>
      <div
        className={styles.scrim}
        onClick={() => cart.setOpen(false)}
        aria-hidden="true"
      />
      <aside
        className={styles.drawer}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping basket"
      >
        <div className={styles.drawerHead}>
          <h2 className={styles.drawerTitle}>Your Cabin Basket</h2>
          <button
            type="button"
            className={styles.iconButton}
            onClick={() => cart.setOpen(false)}
          >
            Close
          </button>
        </div>

        <div className={styles.shippingBar}>
          {rows.length === 0
            ? 'Free US shipping on orders $65+'
            : remaining > 0
              ? `Add ${formatPrice(remaining)} more for free US shipping!`
              : 'Hooray — you unlocked free US shipping!'}
        </div>

        <div className={styles.drawerBody}>
          {rows.length === 0 && (
            <div className={styles.emptyCart}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/storybook/teacup.png"
                alt=""
                className={styles.spotArt}
                style={{ width: 130, margin: '0 auto 12px' }}
              />
              <p style={{ margin: '0 0 6px', fontWeight: 800, color: 'var(--pine)', fontSize: '1.08rem' }}>
                Your basket is still empty!
              </p>
              <p style={{ margin: 0, fontSize: '0.92rem' }}>
                Toss in a cozy mug, woodland tee, or sticker pack to get started.
              </p>
            </div>
          )}

          {rows.map(({ line, product }) => (
            <div key={line.slug + line.size} className={styles.cartLine}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={product.images[0].src} alt={product.name} />
              <div>
                <div className={styles.lineName}>{product.name}</div>
                <div className={styles.lineMeta}>
                  {product.color.name} · {line.size}
                </div>
                <div className={styles.qty}>
                  <button
                    type="button"
                    aria-label="Remove one"
                    onClick={() => cart.setQty(line, line.qty - 1)}
                  >
                    −
                  </button>
                  <span>{line.qty}</span>
                  <button
                    type="button"
                    aria-label="Add one"
                    onClick={() => cart.setQty(line, line.qty + 1)}
                  >
                    +
                  </button>
                </div>
              </div>
              <div className={styles.linePrice}>
                {formatPrice(priceForSize(product, line.size) * line.qty)}
              </div>
            </div>
          ))}
        </div>

        {rows.length > 0 && (
          <div className={styles.drawerFoot}>
            <form
              className={styles.promoRow}
              onSubmit={(e) => {
                e.preventDefault()
                const cleaned = promoCode.trim().toUpperCase()
                if (!cleaned) return
                setAppliedCode(cleaned)
                setNotice(`Coupon "${cleaned}" will be applied at checkout.`)
              }}
            >
              <input
                type="text"
                value={promoCode}
                onChange={(e) => {
                  setPromoCode(e.target.value)
                  if (appliedCode) setAppliedCode(null)
                }}
                placeholder="Coupon code"
                aria-label="Coupon code"
                className={styles.promoInput}
              />
              <button type="submit" className={styles.promoBtn}>
                {appliedCode ? 'Applied' : 'Apply'}
              </button>
            </form>
            <div className={styles.subtotal}>
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <p className={styles.buyNote} style={{ marginTop: 0, marginBottom: 14 }}>
              Shipping &amp; tax calculated at Stripe Checkout. Printed fresh by Printful.
            </p>
            {notice && (
              <p className={styles.alert} role="status">
                {notice}
              </p>
            )}
            <button
              type="button"
              className={styles.buyButton}
              onClick={handleCheckout}
              disabled={busy}
            >
              {busy ? 'Opening Checkout…' : 'Checkout with Stripe'}
            </button>
          </div>
        )}
      </aside>
    </>
  )
}
