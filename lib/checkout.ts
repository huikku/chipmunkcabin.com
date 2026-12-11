/*
 * Chipmunk Cabin - Checkout, Live Coupon Preview & Newsletter Client
 * Reuses the exact pukedup.com / puke-server Printful + Stripe Checkout contract.
 */

const apiBaseUrl = (process.env.NEXT_PUBLIC_API_BASE_URL || '').replace(/\/$/, '')

export interface CheckoutItem {
  product: string
  color: string
  size: string
  qty: number
}

export type CheckoutResult =
  | { ok: true; url: string; order: string }
  | { ok: false; reason: 'prototype' | 'failed'; message: string }

export interface CheckoutPreview {
  promo_code: string | null
  items_subtotal_cents: number
  stripe_fee_cents: number
  shipping_cents: number
  total_cents: number
  lines: Array<{
    product: string
    size: string
    quantity: number
    unit_price_cents: number
  }>
}

export type PreviewResult =
  | { ok: true; preview: CheckoutPreview }
  | { ok: false; message: string }

async function fetchWithTimeout(url: string, init: RequestInit, ms = 15000): Promise<Response> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), ms)
  try {
    return await fetch(url, { ...init, signal: controller.signal })
  } finally {
    clearTimeout(timer)
  }
}

export async function previewCheckout(
  collectionSlug: string,
  items: CheckoutItem[],
  promoCode?: string,
): Promise<PreviewResult> {
  if (!apiBaseUrl) {
    return { ok: false, message: 'Checkout server is not configured.' }
  }
  try {
    const response = await fetchWithTimeout(
      apiBaseUrl + '/api/puke/checkout/preview',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          drop: collectionSlug,
          items,
          ...(promoCode ? { promo_code: promoCode.trim().toUpperCase() } : {}),
        }),
      },
      10000,
    )
    const json = await response.json().catch(() => null)
    if (response.ok && json?.data) {
      return { ok: true, preview: json.data as CheckoutPreview }
    }
    return {
      ok: false,
      message: json?.error?.message || 'Invalid coupon code.',
    }
  } catch {
    return {
      ok: false,
      message: 'Could not verify coupon right now. Please try again.',
    }
  }
}

export async function startCheckout(
  collectionSlug: string,
  items: CheckoutItem[],
  promoCode?: string,
): Promise<CheckoutResult> {
  if (!apiBaseUrl) {
    return {
      ok: false,
      reason: 'prototype',
      message:
        'Prototype preview — Stripe + Printful checkout connects as soon as we deploy the backend.',
    }
  }

  try {
    const response = await fetchWithTimeout(
      apiBaseUrl + '/api/puke/checkout',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          drop: collectionSlug,
          items,
          ...(promoCode ? { promo_code: promoCode.trim().toUpperCase() } : {}),
        }),
      },
      15000,
    )
    const json = await response.json().catch(() => null)
    const url = json?.data?.url
    if (response.ok && url) return { ok: true, url, order: json.data.order }
    return {
      ok: false,
      reason: 'failed',
      message:
        json?.error?.message ||
        'Could not start checkout right now. Please try again in a moment.',
    }
  } catch (err) {
    const timedOut = err instanceof DOMException && err.name === 'AbortError'
    return {
      ok: false,
      reason: 'failed',
      message: timedOut
        ? 'Checkout took too long to respond. Please click Checkout again.'
        : 'Could not reach checkout server. Please check your connection.',
    }
  }
}

export async function subscribePorchNotes(email: string): Promise<boolean> {
  if (!apiBaseUrl) return true
  try {
    const response = await fetchWithTimeout(
      apiBaseUrl + '/api/puke/public/subscribe',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: 'chipmunk-cabin-porch-notes' }),
      },
      10000,
    )
    return response.ok
  } catch {
    return false
  }
}
