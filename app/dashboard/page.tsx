'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_BASE ||
  'https://puke-server-production.up.railway.app'

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '')
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

interface SummaryData {
  window_days: number
  generated_at: string
  traffic: {
    page_views: number
    unique_visitors: number
    product_views: number
    add_to_carts: number
    checkout_starts: number
    top_referrers: { source: string; count: number }[]
    top_paths: { path: string; count: number }[]
  }
  funnel: {
    page_views: number
    product_views: number
    add_to_carts: number
    checkout_starts: number
    paid_orders: number
    view_to_cart_rate: number
    cart_to_checkout_rate: number
    checkout_to_paid_rate: number
    overall_conversion_rate: number
  }
  sales: {
    paid_orders: number
    gross_revenue_cents: number
    printful_cost_cents: number
    est_stripe_fee_cents: number
    est_net_margin_cents: number
    recent_orders: {
      id: string
      lookup_id: string
      created_at: string
      customer_email: string | null
      total_cents: number
      fulfillment_status: string | null
      printful_order_id: string | null
      printful_status: string | null
      promo_code: string | null
    }[]
  }
  per_product: {
    slug: string
    name: string
    product_views: number
    add_to_carts: number
    checkout_starts: number
    units_sold: number
    revenue_cents: number
    view_to_cart_rate: number
    conversion_rate: number
  }[]
  fulfillment: {
    printful_configured: boolean
    counts_by_status: Record<string, number>
  }
  subscribers: {
    total_unique: number
    recent: { email: string; source: string; subscribed_at: string }[]
  }
  integrations: {
    stripe: boolean
    printful: boolean
    resend: boolean
    gmail: boolean
  }
}

const fmtUsd = (cents: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
    (cents || 0) / 100,
  )

async function refreshSupabaseSession(): Promise<string | null> {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return null
  const refresh = window.localStorage.getItem('cc_sb_refresh')
  if (!refresh) return null
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_ANON_KEY,
      },
      body: JSON.stringify({ refresh_token: refresh }),
    })
    if (!res.ok) return null
    const j = await res.json()
    if (j.access_token) {
      window.localStorage.setItem('cc_admin_token', j.access_token)
      if (j.refresh_token) window.localStorage.setItem('cc_sb_refresh', j.refresh_token)
      if (j.user?.email) window.localStorage.setItem('cc_admin_email', j.user.email)
      return j.access_token
    }
  } catch {
    return null
  }
  return null
}

export default function ChipmunkDashboardPage() {
  const [token, setToken] = useState('')
  const [signedInEmail, setSignedInEmail] = useState('')
  const [days, setDays] = useState(30)
  const [data, setData] = useState<SummaryData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Account sign-in state (Email 6-digit code or password)
  const [email, setEmail] = useState('jhuikku@gmail.com')
  const [otpSent, setOtpSent] = useState(false)
  const [otpCode, setOtpCode] = useState('')
  const [password, setPassword] = useState('')
  const [authMode, setAuthMode] = useState<'code' | 'password' | 'token'>('code')
  const [authBusy, setAuthBusy] = useState(false)
  const [authMsg, setAuthMsg] = useState<string | null>(null)

  const loadSummary = useCallback(async (tok: string, windowDays: number, allowRefresh = true) => {
    if (!tok.trim()) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(
        `${API_BASE}/api/puke/admin/chipmunk-summary?days=${windowDays}`,
        { headers: { Authorization: `Bearer ${tok.trim()}` } },
      )
      if (res.status === 401 && allowRefresh) {
        const fresh = await refreshSupabaseSession()
        if (fresh) {
          setToken(fresh)
          return loadSummary(fresh, windowDays, false)
        }
      }
      const json = await res.json()
      if (!res.ok || !json.success) {
        setError(json.message || json.error || `HTTP ${res.status}`)
        setData(null)
      } else {
        setData(json.data)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Network error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search)
    const fromUrl = sp.get('token')
    const saved = window.localStorage.getItem('cc_admin_token') || ''
    const savedEmail = window.localStorage.getItem('cc_admin_email') || ''
    if (savedEmail) setSignedInEmail(savedEmail)
    const initial = fromUrl || saved
    if (fromUrl) {
      window.localStorage.setItem('cc_admin_token', fromUrl)
      window.history.replaceState({}, '', '/dashboard/')
    }
    if (initial) {
      setToken(initial)
      loadSummary(initial, 30)
    }
  }, [loadSummary])

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault()
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      setError('Account sign-in is not configured on this build.')
      return
    }
    setAuthBusy(true)
    setError(null)
    setAuthMsg(null)
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: SUPABASE_ANON_KEY,
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          create_user: false,
        }),
      })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        setError(j.msg || j.error_description || j.message || `Could not send code (${res.status})`)
      } else {
        setOtpSent(true)
        setAuthMsg(`Sent a 6-digit sign-in code to ${email.trim().toLowerCase()}. Check your inbox!`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error')
    } finally {
      setAuthBusy(false)
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault()
    setAuthBusy(true)
    setError(null)
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: SUPABASE_ANON_KEY,
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          token: otpCode.trim(),
          type: 'email',
        }),
      })
      const j = await res.json().catch(() => ({}))
      if (!res.ok || !j.access_token) {
        setError(j.msg || j.error_description || j.message || 'Invalid or expired code.')
      } else {
        window.localStorage.setItem('cc_admin_token', j.access_token)
        if (j.refresh_token) window.localStorage.setItem('cc_sb_refresh', j.refresh_token)
        const acctEmail = j.user?.email || email.trim().toLowerCase()
        window.localStorage.setItem('cc_admin_email', acctEmail)
        setSignedInEmail(acctEmail)
        setToken(j.access_token)
        setOtpSent(false)
        setOtpCode('')
        loadSummary(j.access_token, days)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error')
    } finally {
      setAuthBusy(false)
    }
  }

  async function handlePasswordSignIn(e: React.FormEvent) {
    e.preventDefault()
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      setError('Account sign-in is not configured on this build.')
      return
    }
    setAuthBusy(true)
    setError(null)
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: SUPABASE_ANON_KEY,
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      })
      const j = await res.json().catch(() => ({}))
      if (!res.ok || !j.access_token) {
        setError(j.msg || j.error_description || j.message || 'Invalid email or password.')
      } else {
        window.localStorage.setItem('cc_admin_token', j.access_token)
        if (j.refresh_token) window.localStorage.setItem('cc_sb_refresh', j.refresh_token)
        const acctEmail = j.user?.email || email.trim().toLowerCase()
        window.localStorage.setItem('cc_admin_email', acctEmail)
        setSignedInEmail(acctEmail)
        setToken(j.access_token)
        setPassword('')
        loadSummary(j.access_token, days)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error')
    } finally {
      setAuthBusy(false)
    }
  }

  function handleTokenConnect(e: React.FormEvent) {
    e.preventDefault()
    const clean = token.trim()
    if (!clean) return
    window.localStorage.setItem('cc_admin_token', clean)
    loadSummary(clean, days)
  }

  function handleSignOut() {
    window.localStorage.removeItem('cc_admin_token')
    window.localStorage.removeItem('cc_sb_refresh')
    window.localStorage.removeItem('cc_admin_email')
    setToken('')
    setSignedInEmail('')
    setData(null)
    setError(null)
    setAuthMsg(null)
  }

  function handleWindowChange(d: number) {
    setDays(d)
    if (token.trim()) loadSummary(token, d)
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px 14px',
    borderRadius: 12,
    border: '2px solid #d9c5a3',
    fontSize: 15,
    marginBottom: 12,
    boxSizing: 'border-box',
    background: '#fff',
  }

  const primaryBtnStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px 16px',
    borderRadius: 12,
    border: 'none',
    background: '#5b371e',
    color: '#fffaf0',
    fontWeight: 800,
    fontSize: 15,
    cursor: 'pointer',
  }

  return (
    <main
      style={{
        minHeight: '100vh',
        background: '#fbf5e8',
        color: '#3c2415',
        fontFamily: 'var(--font-sans)',
        padding: '28px 20px 64px',
      }}
    >
      <div style={{ maxWidth: 1080, margin: '0 auto' }}>
        <header
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            marginBottom: 24,
            paddingBottom: 16,
            borderBottom: '2px solid #e7d8be',
          }}
        >
          <div>
            <Link
              href="/"
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: '#7a573e',
                textDecoration: 'none',
              }}
            >
              ← Back to Chipmunk Cabin
            </Link>
            <h1
              style={{
                margin: '4px 0 0',
                fontFamily: 'var(--font-display)',
                fontSize: 30,
                color: '#3c2415',
              }}
            >
              Chipmunk Cabin · Sales &amp; Funnel Dashboard
            </h1>
            {signedInEmail && data && (
              <p style={{ margin: '4px 0 0', fontSize: 13, color: '#7a573e' }}>
                Signed in as <strong>{signedInEmail}</strong> ·{' '}
                <button
                  type="button"
                  onClick={handleSignOut}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#5b371e',
                    textDecoration: 'underline',
                    cursor: 'pointer',
                    padding: 0,
                    fontWeight: 700,
                  }}
                >
                  Sign out
                </button>
              </p>
            )}
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {[7, 30, 90].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => handleWindowChange(d)}
                style={{
                  padding: '8px 14px',
                  borderRadius: 999,
                  border: '2px solid #5b371e',
                  background: days === d ? '#5b371e' : '#fffaf0',
                  color: days === d ? '#fffaf0' : '#5b371e',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {d}d
              </button>
            ))}
            {data && (
              <button
                type="button"
                onClick={() => loadSummary(token, days)}
                style={{
                  padding: '8px 14px',
                  borderRadius: 999,
                  border: '2px solid #2f6f4e',
                  background: '#2f6f4e',
                  color: '#fff',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {loading ? 'Refreshing…' : 'Refresh'}
              </button>
            )}
          </div>
        </header>

        {!data && (
          <div
            style={{
              background: '#fffaf0',
              border: '2px solid #e7d8be',
              borderRadius: 18,
              padding: 24,
              maxWidth: 480,
              margin: '40px auto',
            }}
          >
            <h2 style={{ margin: '0 0 6px', fontFamily: 'var(--font-display)' }}>
              Sign in to Cabin Stats
            </h2>
            <p style={{ margin: '0 0 18px', fontSize: 14, color: '#6b4f3a' }}>
              Sign in once with your admin email (<strong>jhuikku@gmail.com</strong>) —
              no token needed. Your browser stays signed in automatically.
            </p>

            {authMode === 'code' && !otpSent && (
              <form onSubmit={handleSendOtp}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jhuikku@gmail.com"
                  required
                  style={inputStyle}
                />
                <button type="submit" disabled={authBusy} style={primaryBtnStyle}>
                  {authBusy ? 'Sending code…' : 'Email me a 6-digit sign-in code'}
                </button>
              </form>
            )}

            {authMode === 'code' && otpSent && (
              <form onSubmit={handleVerifyOtp}>
                <input
                  type="text"
                  inputMode="numeric"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="Enter 6-digit code from email"
                  required
                  autoFocus
                  style={inputStyle}
                />
                <button type="submit" disabled={authBusy} style={primaryBtnStyle}>
                  {authBusy ? 'Verifying…' : 'Verify & Open Dashboard'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false)
                    setOtpCode('')
                  }}
                  style={{
                    marginTop: 10,
                    background: 'none',
                    border: 'none',
                    color: '#7a573e',
                    textDecoration: 'underline',
                    cursor: 'pointer',
                    fontSize: 13,
                  }}
                >
                  Use a different email or resend
                </button>
              </form>
            )}

            {authMode === 'password' && (
              <form onSubmit={handlePasswordSignIn}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jhuikku@gmail.com"
                  required
                  style={inputStyle}
                />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                  style={inputStyle}
                />
                <button type="submit" disabled={authBusy} style={primaryBtnStyle}>
                  {authBusy ? 'Signing in…' : 'Sign in'}
                </button>
              </form>
            )}

            {authMode === 'token' && (
              <form onSubmit={handleTokenConnect}>
                <input
                  type="password"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="AGENT_ADMIN_TOKEN"
                  required
                  style={inputStyle}
                />
                <button type="submit" disabled={loading} style={primaryBtnStyle}>
                  {loading ? 'Loading…' : 'Open with Token'}
                </button>
              </form>
            )}

            {authMsg && (
              <p style={{ color: '#2f6f4e', marginTop: 12, fontWeight: 700, fontSize: 14 }}>
                {authMsg}
              </p>
            )}
            {error && (
              <p style={{ color: '#b42318', marginTop: 12, fontWeight: 700, fontSize: 14 }}>
                {error}
              </p>
            )}

            <div
              style={{
                marginTop: 18,
                paddingTop: 14,
                borderTop: '1px solid #eadcc4',
                display: 'flex',
                gap: 14,
                fontSize: 12,
                color: '#7a573e',
              }}
            >
              {authMode !== 'code' && (
                <button
                  type="button"
                  onClick={() => { setAuthMode('code'); setError(null) }}
                  style={{ background: 'none', border: 'none', color: '#5b371e', textDecoration: 'underline', cursor: 'pointer', padding: 0 }}
                >
                  Email code
                </button>
              )}
              {authMode !== 'password' && (
                <button
                  type="button"
                  onClick={() => { setAuthMode('password'); setError(null) }}
                  style={{ background: 'none', border: 'none', color: '#5b371e', textDecoration: 'underline', cursor: 'pointer', padding: 0 }}
                >
                  Password
                </button>
              )}
              {authMode !== 'token' && (
                <button
                  type="button"
                  onClick={() => { setAuthMode('token'); setError(null) }}
                  style={{ background: 'none', border: 'none', color: '#5b371e', textDecoration: 'underline', cursor: 'pointer', padding: 0 }}
                >
                  Agent token
                </button>
              )}
            </div>
          </div>
        )}

        {data && (
          <>
            {/* Top KPI Cards */}
            <section
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))',
                gap: 12,
                marginBottom: 24,
              }}
            >
              {[
                { label: 'Unique Visitors', value: String(data.traffic.unique_visitors) },
                { label: 'Page Views', value: String(data.traffic.page_views) },
                { label: 'Product Views', value: String(data.funnel.product_views) },
                { label: 'Add to Carts', value: String(data.funnel.add_to_carts) },
                { label: 'Paid Orders', value: String(data.sales.paid_orders) },
                { label: 'Gross Revenue', value: fmtUsd(data.sales.gross_revenue_cents) },
                { label: 'Est. Net Margin', value: fmtUsd(data.sales.est_net_margin_cents) },
                { label: 'Email Subscribers', value: String(data.subscribers.total_unique) },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  style={{
                    background: '#fffaf0',
                    border: '2px solid #e7d8be',
                    borderRadius: 16,
                    padding: '14px 16px',
                  }}
                >
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#7a573e', textTransform: 'uppercase' }}>
                    {kpi.label}
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 800, marginTop: 4, fontFamily: 'var(--font-display)' }}>
                    {kpi.value}
                  </div>
                </div>
              ))}
            </section>

            {/* Funnel Summary */}
            <section
              style={{
                background: '#fffaf0',
                border: '2px solid #e7d8be',
                borderRadius: 18,
                padding: 20,
                marginBottom: 24,
              }}
            >
              <h2 style={{ margin: '0 0 12px', fontFamily: 'var(--font-display)', fontSize: 20 }}>
                Storefront Conversion Funnel ({data.window_days} days)
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
                <div>
                  <strong>View → Cart:</strong> {data.funnel.view_to_cart_rate}%
                </div>
                <div>
                  <strong>Cart → Checkout:</strong> {data.funnel.cart_to_checkout_rate}%
                </div>
                <div>
                  <strong>Checkout → Paid:</strong> {data.funnel.checkout_to_paid_rate}%
                </div>
                <div>
                  <strong>Overall Conversion:</strong> {data.funnel.overall_conversion_rate}%
                </div>
              </div>
            </section>

            {/* Per-Product Performance */}
            <section
              style={{
                background: '#fffaf0',
                border: '2px solid #e7d8be',
                borderRadius: 18,
                padding: 20,
                marginBottom: 24,
                overflowX: 'auto',
              }}
            >
              <h2 style={{ margin: '0 0 12px', fontFamily: 'var(--font-display)', fontSize: 20 }}>
                Per-Product Funnel &amp; Sales
              </h2>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '2px solid #e7d8be' }}>
                    <th style={{ padding: '8px 6px' }}>Product</th>
                    <th style={{ padding: '8px 6px' }}>Views</th>
                    <th style={{ padding: '8px 6px' }}>Carts</th>
                    <th style={{ padding: '8px 6px' }}>Checkouts</th>
                    <th style={{ padding: '8px 6px' }}>Sold</th>
                    <th style={{ padding: '8px 6px' }}>Revenue</th>
                    <th style={{ padding: '8px 6px' }}>View→Cart</th>
                    <th style={{ padding: '8px 6px' }}>Conv %</th>
                  </tr>
                </thead>
                <tbody>
                  {data.per_product.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ padding: 14, color: '#7a573e' }}>
                        No product funnel events recorded yet in this window.
                      </td>
                    </tr>
                  ) : (
                    data.per_product.map((p) => (
                      <tr key={p.slug} style={{ borderBottom: '1px solid #f0e4ce' }}>
                        <td style={{ padding: '8px 6px', fontWeight: 700 }}>{p.name}</td>
                        <td style={{ padding: '8px 6px' }}>{p.product_views}</td>
                        <td style={{ padding: '8px 6px' }}>{p.add_to_carts}</td>
                        <td style={{ padding: '8px 6px' }}>{p.checkout_starts}</td>
                        <td style={{ padding: '8px 6px' }}>{p.units_sold}</td>
                        <td style={{ padding: '8px 6px' }}>{fmtUsd(p.revenue_cents)}</td>
                        <td style={{ padding: '8px 6px' }}>{p.view_to_cart_rate}%</td>
                        <td style={{ padding: '8px 6px' }}>{p.conversion_rate}%</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </section>

            {/* Referrers & Subscribers */}
            <section
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: 16,
              }}
            >
              <div
                style={{
                  background: '#fffaf0',
                  border: '2px solid #e7d8be',
                  borderRadius: 18,
                  padding: 20,
                }}
              >
                <h2 style={{ margin: '0 0 12px', fontFamily: 'var(--font-display)', fontSize: 18 }}>
                  Top Referrers
                </h2>
                {data.traffic.top_referrers.length === 0 ? (
                  <p style={{ margin: 0, color: '#7a573e', fontSize: 14 }}>
                    Direct traffic only so far.
                  </p>
                ) : (
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14 }}>
                    {data.traffic.top_referrers.map((r) => (
                      <li key={r.source}>
                        <strong>{r.source}</strong>: {r.count}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div
                style={{
                  background: '#fffaf0',
                  border: '2px solid #e7d8be',
                  borderRadius: 18,
                  padding: 20,
                }}
              >
                <h2 style={{ margin: '0 0 12px', fontFamily: 'var(--font-display)', fontSize: 18 }}>
                  Recent Porch Notes Subscribers ({data.subscribers.total_unique})
                </h2>
                {data.subscribers.recent.length === 0 ? (
                  <p style={{ margin: 0, color: '#7a573e', fontSize: 14 }}>
                    No subscribers recorded yet.
                  </p>
                ) : (
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14 }}>
                    {data.subscribers.recent.slice(0, 10).map((s) => (
                      <li key={s.email}>
                        {s.email} <span style={{ color: '#7a573e' }}>({s.source})</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

            <p style={{ marginTop: 20, fontSize: 12, color: '#7a573e' }}>
              Last updated: {new Date(data.generated_at).toLocaleString()} · Integrations: Stripe{' '}
              {data.integrations.stripe ? '✓' : '✗'} · Printful{' '}
              {data.integrations.printful ? '✓' : '✗'} · Resend{' '}
              {data.integrations.resend ? '✓' : '✗'}
            </p>
          </>
        )}
      </div>
    </main>
  )
}
