'use client'

import { useState } from 'react'

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_BASE ||
  'https://puke-server-production.up.railway.app'

const TOPICS = [
  { value: 'order_support', label: 'Order or Shipping Help' },
  { value: 'sizing_product', label: 'Sizing or Product Question' },
  { value: 'design_idea', label: 'Merch or Design Idea' },
  { value: 'collab_press', label: 'Collaboration / Media Inquiry' },
  { value: 'general', label: 'General Question / Say Hello' },
]

export default function ContactForm() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [topic, setTopic] = useState('order_support')
  const [orderLookup, setOrderLookup] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [ticketId, setTicketId] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      const res = await fetch(`${API_BASE}/api/puke/support/tickets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: topic,
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
          metadata: {
            store: 'chipmunk-cabin',
            source: 'contact_page',
            customer_name: name.trim() || undefined,
            order_lookup: orderLookup.trim() || undefined,
          },
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json.success) {
        setError(
          json?.error?.message ||
            json?.message ||
            'Could not send your message right now. Please try again or email hello@chipmunk-cabin.com.',
        )
      } else {
        const id = json?.data?.ticket?.id || 'received'
        setTicketId(String(id).slice(0, 8).toUpperCase())
        setName('')
        setEmail('')
        setOrderLookup('')
        setSubject('')
        setMessage('')
      }
    } catch {
      setError('Network error — please try again or email hello@chipmunk-cabin.com.')
    } finally {
      setBusy(false)
    }
  }

  const fieldStyle: React.CSSProperties = {
    width: '100%',
    padding: '11px 14px',
    borderRadius: 12,
    border: '2px solid #dfd0b8',
    background: '#fff',
    color: '#3c2415',
    fontSize: 15,
    fontFamily: 'inherit',
    boxSizing: 'border-box',
  }

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: 13,
    fontWeight: 700,
    color: '#5b371e',
    marginBottom: 5,
  }

  if (ticketId) {
    return (
      <div
        style={{
          background: '#f0f7f2',
          border: '2px solid #2f6f4e',
          borderRadius: 18,
          padding: 24,
          margin: '24px 0',
        }}
      >
        <h2 style={{ margin: '0 0 8px', color: '#21543a' }}>
          Got it — your note is in the cabin mailbox!
        </h2>
        <p style={{ margin: '0 0 12px', color: '#2c4638' }}>
          Reference <strong>#{ticketId}</strong>. Our Chipmunk Cabin support team will
          review it and follow up by email within 1–2 business days.
        </p>
        <button
          type="button"
          onClick={() => setTicketId(null)}
          style={{
            padding: '10px 16px',
            borderRadius: 999,
            border: '2px solid #2f6f4e',
            background: '#fff',
            color: '#2f6f4e',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Send another message
        </button>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        background: '#fffaf0',
        border: '2px solid #e7d8be',
        borderRadius: 20,
        padding: 24,
        margin: '24px 0',
        display: 'grid',
        gap: 14,
      }}
    >
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14 }}>
        <div>
          <label htmlFor="cc-name" style={labelStyle}>Your Name</label>
          <input
            id="cc-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Maple Fan"
            style={fieldStyle}
          />
        </div>
        <div>
          <label htmlFor="cc-email" style={labelStyle}>Email Address *</label>
          <input
            id="cc-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            style={fieldStyle}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14 }}>
        <div>
          <label htmlFor="cc-topic" style={labelStyle}>Topic</label>
          <select
            id="cc-topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            style={fieldStyle}
          >
            {TOPICS.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="cc-order" style={labelStyle}>Order # (optional)</label>
          <input
            id="cc-order"
            type="text"
            value={orderLookup}
            onChange={(e) => setOrderLookup(e.target.value)}
            placeholder="e.g. DD178EFF"
            style={fieldStyle}
          />
        </div>
      </div>

      <div>
        <label htmlFor="cc-subject" style={labelStyle}>Subject *</label>
        <input
          id="cc-subject"
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="How can we help?"
          style={fieldStyle}
        />
      </div>

      <div>
        <label htmlFor="cc-message" style={labelStyle}>Message *</label>
        <textarea
          id="cc-message"
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your order, sizing question, or idea..."
          style={{ ...fieldStyle, resize: 'vertical' }}
        />
      </div>

      {error && (
        <p style={{ margin: 0, color: '#b42318', fontWeight: 700, fontSize: 14 }}>
          {error}
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={busy}
          style={{
            padding: '12px 22px',
            borderRadius: 999,
            border: 'none',
            background: '#5b371e',
            color: '#fffaf0',
            fontWeight: 800,
            fontSize: 15,
            cursor: busy ? 'wait' : 'pointer',
          }}
        >
          {busy ? 'Sending…' : 'Send to Chipmunk Cabin Support'}
        </button>
      </div>
    </form>
  )
}
