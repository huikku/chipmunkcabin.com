'use client'

import { useState, type FormEvent } from 'react'
import { subscribePorchNotes } from '@/lib/checkout'
import styles from './store.module.css'

export default function SignupForm() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'saving' | 'done' | 'error'>('idle')

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
    setStatus('saving')
    const ok = await subscribePorchNotes(email.trim())
    setStatus(ok ? 'done' : 'error')
    if (ok) setEmail('')
  }

  if (status === 'done') {
    return (
      <p className={styles.signupDone} role="status">
        You&apos;re on the Porch Notes list — we&apos;ll send a note when new designs drop.
      </p>
    )
  }

  return (
    <form className={styles.signupForm} onSubmit={onSubmit}>
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        aria-label="Email address"
        className={styles.signupInput}
      />
      <button
        type="submit"
        className={styles.signupBtn}
        disabled={status === 'saving'}
      >
        {status === 'saving' ? 'Joining…' : 'Join Porch Notes'}
      </button>
    </form>
  )
}
