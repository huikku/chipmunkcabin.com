'use client'

import { useEffect, useMemo, useState } from 'react'
import { trackEvent } from '@/lib/analytics'
import { collection, findProduct, formatPrice, priceForSize } from '@/lib/catalog'
import { cart, useCart, useCartOpen } from '@/lib/cart-store'
import {
  previewCheckout,
  startCheckout,
  type CheckoutPreview,
} from '@/lib/checkout'
import styles from './store.module.css'

const FREE_SHIPPING_CENTS = 6500

export default function CartDrawer() {
  const open = useCartOpen()
  const lines = useCart()
  const [busy, setBusy] = useState(false)
  const [applying, setApplying] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [promoCode, setPromoCode] = useState('')
  const [appliedCode, setAppliedCode] = useState<string | null>(null)
  const [preview, setPreview] = useState<CheckoutPreview | null>(null)

  const rows = useMemo(
    () =>
      lines.flatMap((line) => {
        const product = findProduct(line.slug)
        return product ? [{ line, product }] : []
      }),
    [lines],
  )

  const checkoutItems = useMemo(
    () =>
      rows.map(({ line, product }) => ({
        product: product.slug,
        color: product.color.name,
        size: line.size,
        qty: line.qty,
      })),
    [rows],
  )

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

  // Re-fetch live discounted pricing whenever cart quantities change while a coupon is active.
  useEffect(() => {
    if (!appliedCode) {
      setPreview(null)
      return
    }
    if (checkoutItems.length === 0) {
      setPreview(null)
      return
    }
    let cancelled = false
    previewCheckout(collection.slug, checkoutItems, appliedCode).then((res) => {
      if (cancelled) return
      if (res.ok) {
        setPreview(res.preview)
      }
    })
    return () => {
      cancelled = true
    }
  }, [appliedCode, checkoutItems])

  if (!open) return null

  const retailSubtotal = rows.reduce(
    (sum, r) => sum + priceForSize(r.product, r.line.size) * r.line.qty,
    0,
  )
  const remaining = Math.max(0, FREE_SHIPPING_CENTS - retailSubtotal)

  function linePreviewUnitCents(slug: string, size: string): number | null {
    if (!preview) return null
    const hit = preview.lines.find((l) => l.product === slug && l.size === size)
    return hit ? hit.unit_price_cents : null
  }

  async function handleApplyCoupon(e: React.FormEvent) {
    e.preventDefault()
    const cleaned = promoCode.trim().toUpperCase()
    if (!cleaned || checkoutItems.length === 0) return
    setApplying(true)
    setNotice(null)
    const res = await previewCheckout(collection.slug, checkoutItems, cleaned)
    setApplying(false)
    if (res.ok && res.preview.promo_code) {
      setAppliedCode(res.preview.promo_code)
      setPreview(res.preview)
      setNotice(null)
    } else {
      setAppliedCode(null)
      setPreview(null)
      setNotice(res.ok ? 'Invalid coupon code.' : res.message)
    }
  }

  function handleClearCoupon() {
    setPromoCode('')
    setAppliedCode(null)
    setPreview(null)
    setNotice(null)
  }

  async function handleCheckout() {
    if (checkoutItems.length === 0 || busy) return
    setBusy(true)
    setNotice(null)
    trackEvent({
      event: 'checkout_start',
      slug: checkoutItems.map((i) => i.product).join(','),
      quantity: checkoutItems.reduce((sum, i) => sum + i.qty, 0),
      price_cents: preview ? preview.total_cents : retailSubtotal,
    })
    try {
      const codeToSend = appliedCode || promoCode.trim().toUpperCase() || undefined
      const result = await startCheckout(collection.slug, checkoutItems, codeToSend)
      if (result.ok) {
        window.location.assign(result.url)
        return
      }
      setNotice(result.message)
    } finally {
      setBusy(false)
    }
  }

  const savingsCents = preview
    ? Math.max(0, retailSubtotal - preview.items_subtotal_cents)
    : 0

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
          {appliedCode
            ? `Coupon ${appliedCode} applied — at-cost pricing active`
            : rows.length === 0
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

          {rows.map(({ line, product }) => {
            const retailUnit = priceForSize(product, line.size)
            const discountedUnit = linePreviewUnitCents(product.slug, line.size)
            const isDiscounted = discountedUnit !== null && discountedUnit < retailUnit
            return (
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
                  {isDiscounted ? (
                    <div className={styles.priceStack}>
                      <span className={styles.strikePrice}>
                        {formatPrice(retailUnit * line.qty)}
                      </span>
                      <span>{formatPrice(discountedUnit * line.qty)}</span>
                    </div>
                  ) : (
                    formatPrice(retailUnit * line.qty)
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {rows.length > 0 && (
          <div className={styles.drawerFoot}>
            <form className={styles.promoRow} onSubmit={handleApplyCoupon}>
              <input
                type="text"
                value={promoCode}
                onChange={(e) => {
                  setPromoCode(e.target.value)
                  if (appliedCode) {
                    setAppliedCode(null)
                    setPreview(null)
                  }
                }}
                placeholder="Coupon code"
                aria-label="Coupon code"
                className={styles.promoInput}
                disabled={applying}
              />
              {appliedCode ? (
                <button
                  type="button"
                  className={styles.promoBtn}
                  onClick={handleClearCoupon}
                >
                  Remove
                </button>
              ) : (
                <button
                  type="submit"
                  className={styles.promoBtn}
                  disabled={applying || !promoCode.trim()}
                >
                  {applying ? 'Checking…' : 'Apply'}
                </button>
              )}
            </form>

            {preview ? (
              <div className={styles.summaryRows}>
                <div className={styles.summaryRow}>
                  <span>Items (at-cost)</span>
                  <span>
                    <span className={styles.strikePrice} style={{ marginRight: 6 }}>
                      {formatPrice(retailSubtotal)}
                    </span>
                    {formatPrice(preview.items_subtotal_cents)}
                  </span>
                </div>
                <div className={styles.summaryRow}>
                  <span>Shipping (US Standard)</span>
                  <span>{formatPrice(preview.shipping_cents)}</span>
                </div>
                {preview.stripe_fee_cents > 0 && (
                  <div className={styles.summaryRow}>
                    <span>Payment processing fee</span>
                    <span>{formatPrice(preview.stripe_fee_cents)}</span>
                  </div>
                )}
                <div className={styles.subtotal} style={{ marginTop: 8 }}>
                  <span>Estimated Total</span>
                  <span>{formatPrice(preview.total_cents)}</span>
                </div>
                {savingsCents > 0 && (
                  <p className={styles.savingsNote}>
                    You save {formatPrice(savingsCents)} with {appliedCode}.
                  </p>
                )}
              </div>
            ) : (
              <>
                <div className={styles.subtotal}>
                  <span>Subtotal</span>
                  <span>{formatPrice(retailSubtotal)}</span>
                </div>
                <p className={styles.buyNote} style={{ marginTop: 0, marginBottom: 14 }}>
                  Shipping &amp; tax calculated at Stripe Checkout. Printed fresh by Printful.
                </p>
              </>
            )}

            {notice && (
              <p className={styles.alert} role="status">
                {notice}
              </p>
            )}
            <button
              type="button"
              className={styles.buyButton}
              onClick={handleCheckout}
              disabled={busy || applying}
            >
              {busy ? 'Opening Checkout…' : 'Checkout with Stripe'}
            </button>
          </div>
        )}
      </aside>
    </>
  )
}
