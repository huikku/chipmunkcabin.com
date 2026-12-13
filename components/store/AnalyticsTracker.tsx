'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { trackEvent } from '@/lib/analytics'

export default function AnalyticsTracker() {
  const pathname = usePathname()
  const lastTracked = useRef<string | null>(null)

  useEffect(() => {
    if (!pathname || pathname.startsWith('/dashboard')) return
    if (lastTracked.current === pathname) return
    lastTracked.current = pathname
    trackEvent({ event: 'page_view', path: pathname })
  }, [pathname])

  return null
}
