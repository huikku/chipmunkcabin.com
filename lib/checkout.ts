/*
 * Chipmunk Cabin - Checkout & Newsletter Client
 * Reuses the exact pukedup.com / puke-server Printful + Stripe Checkout contract.
 * When NEXT_PUBLIC_API_BASE_URL is unset (prototype mode), checkout shows a
 * friendly preview notice without leaving the page.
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

export async function startCheckout(
  collectionSlug: string,
  items: CheckoutItem[],
  promoCode?: string,
): Promise<CheckoutResult> {
  if (!apiBaseUrl) {
    return {
      ok: false,
      reason: 'prototype',
      message: promoCode
        ? `Prototype preview — code "${promoCode.toUpperCase()}" will apply server-side Printful at-cost pricing + exact Stripe fee once checkout is deployed.`
        : 'Prototype preview — Stripe + Printful checkout connects as soon as we deploy the backend.',
    }
  }

  try {
    const response = await fetch(apiBaseUrl + '/api/puke/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        drop: collectionSlug,
        items,
        ...(promoCode ? { promo_code: promoCode.trim().toUpperCase() } : {}),
      }),
    })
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
  } catch {
    return {
      ok: false,
      reason: 'failed',
      message: 'Could not reach checkout server. Please check your connection.',
    }
  }
}

export async function subscribePorchNotes(email: string): Promise<boolean> {
  if (!apiBaseUrl) return true
  try {
    const response = await fetch(apiBaseUrl + '/api/puke/public/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, source: 'chipmunk-cabin-porch-notes' }),
    })
    return response.ok
  } catch {
    return false
  }
}
