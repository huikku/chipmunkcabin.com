/*
 * Chipmunk Cabin - Browser Cart Store
 * Same lean browser-only contract as pukedup.com: the server owns
 * final pricing, Printful variant mapping, tax, and shipping at checkout.
 */

import { useSyncExternalStore } from 'react'

export interface CartLine {
  collection: string
  slug: string
  size: string
  qty: number
}

const STORAGE_KEY = 'chipmunk_cabin_cart_v1'
const MAX_QTY = 10

let lines: CartLine[] = []
let open = false
let loaded = false
const listeners = new Set<() => void>()

function load() {
  if (loaded || typeof window === 'undefined') return
  loaded = true
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    if (Array.isArray(parsed)) lines = parsed
  } catch {
    lines = []
  }
}

function emit(nextLines: CartLine[] = lines) {
  lines = nextLines
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
  } catch {
    // Private browsing or blocked storage: cart still works in-memory.
  }
  listeners.forEach((fn) => fn())
}

function subscribe(fn: () => void) {
  load()
  listeners.add(fn)
  return () => listeners.delete(fn)
}

const sameLine = (a: CartLine, b: Pick<CartLine, 'slug' | 'size'>) =>
  a.slug === b.slug && a.size === b.size

export const cart = {
  add(line: Omit<CartLine, 'qty'>, qty = 1) {
    load()
    const existing = lines.find((l) => sameLine(l, line))
    emit(
      existing
        ? lines.map((l) =>
            l === existing ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l,
          )
        : [...lines, { ...line, qty }],
    )
    cart.setOpen(true)
  },
  setQty(line: Pick<CartLine, 'slug' | 'size'>, qty: number) {
    emit(
      qty <= 0
        ? lines.filter((l) => !sameLine(l, line))
        : lines.map((l) =>
            sameLine(l, line) ? { ...l, qty: Math.min(MAX_QTY, qty) } : l,
          ),
    )
  },
  clear() {
    emit([])
  },
  setOpen(next: boolean) {
    open = next
    listeners.forEach((fn) => fn())
  },
}

const EMPTY: CartLine[] = []

export function useCart(): CartLine[] {
  return useSyncExternalStore(subscribe, () => lines, () => EMPTY)
}

export function useCartOpen(): boolean {
  return useSyncExternalStore(subscribe, () => open, () => false)
}
