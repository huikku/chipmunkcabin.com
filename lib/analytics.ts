'use client'

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE ||
  'https://puke-server-production.up.railway.app'

function getVisitorId(): string {
  if (typeof window === 'undefined') return ''
  try {
    const key = 'cc_vid'
    let id = window.sessionStorage.getItem(key)
    if (!id) {
      id =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID().slice(0, 16)
          : Math.random().toString(36).slice(2, 14)
      window.sessionStorage.setItem(key, id)
    }
    return id
  } catch {
    return ''
  }
}

function getUtmParams() {
  if (typeof window === 'undefined') return {}
  try {
    const sp = new URLSearchParams(window.location.search)
    const out: Record<string, string> = {}
    for (const k of ['utm_source', 'utm_medium', 'utm_campaign'] as const) {
      const v = sp.get(k)
      if (v) out[k] = v.slice(0, 80)
    }
    return out
  } catch {
    return {}
  }
}

export function trackEvent(payload: {
  event: 'page_view' | 'product_view' | 'add_to_cart' | 'checkout_start'
  path?: string
  slug?: string
  name?: string
  size?: string
  quantity?: number
  price_cents?: number
}) {
  if (typeof window === 'undefined') return
  const body = {
    store: 'chipmunk-cabin',
    path: payload.path ?? window.location.pathname,
    referrer: document.referrer || undefined,
    visitor_id: getVisitorId() || undefined,
    ...getUtmParams(),
    ...payload,
  }
  try {
    fetch(`${API_BASE}/api/puke/public/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      keepalive: true,
    }).catch(() => {})
  } catch {
    // Analytics should never interrupt storefront UX.
  }
}
