'use client'

/**
 * @fileoverview Forke Platform
 * @copyright (c) 2026 Forke Inc. (https://www.forke.space/)
 *
 * Source-Available License (Non-Commercial / Fair Source).
 * This source code is open for inspection, learning, and personal development.
 * Commercial use, hosting, or resale as a paid service without an explicit
 * commercial license from Forke Inc. is strictly prohibited.
 */

import React, { createContext, useContext, useEffect, useRef, useState } from 'react'

export type ConsentState = 'accepted' | 'declined' | null

type ConsentContextType = {
  consent: ConsentState
  acceptConsent: () => void
  declineConsent: () => void
}

const ConsentContext = createContext<ConsentContextType>({
  consent: null,
  acceptConsent: () => {},
  declineConsent: () => {},
})

export function CookieConsentProvider({ children }: { children: React.ReactNode }) {
  const [consent, setConsent] = useState<ConsentState>(null)

  const currentConsent = useRef<ConsentState>(null)
  useEffect(() => {
    const sync = () => {
      const shared = location.hostname === 'forke.space' || location.hostname.endsWith('.forke.space')
      const saved = document.cookie.match(/(?:^|; )forke_analytics_consent=([^;]*)/)
      const legacy = document.cookie.match(/(?:^|; )forke_cookie_consent=([^;]*)/)
      const value = (saved ?? legacy)?.[1]
      const next = value === 'accepted' || value === 'declined' ? value : null
      if (!saved && next && shared) {
        document.cookie = `forke_analytics_consent=${next}; Path=/; SameSite=Lax; Domain=forke.space; Secure; Max-Age=31536000`
      }
      const withdrawn = currentConsent.current === 'accepted' && next !== 'accepted'
      currentConsent.current = next
      setConsent(next)
      if (withdrawn) window.location.reload()
    }
    sync()
    window.addEventListener('focus', sync)
    window.addEventListener('pageshow', sync)
    window.addEventListener('forke-analytics-preference', sync)
    return () => {
      window.removeEventListener('focus', sync)
      window.removeEventListener('pageshow', sync)
      window.removeEventListener('forke-analytics-preference', sync)
    }
  }, [])

  const setPreference = (choice: Exclude<ConsentState, null>) => {
    const shared = location.hostname === 'forke.space' || location.hostname.endsWith('.forke.space')
    const domain = shared ? '; Domain=forke.space; Secure' : ''
    const base = '; Path=/; SameSite=Lax'
    const expired = base + '; Max-Age=0'

    // Remove older host-only preferences before writing the shared choice.
    if (shared) document.cookie = 'forke_cookie_consent=' + expired
    document.cookie = `forke_analytics_consent=${choice}${base}; Max-Age=31536000${domain}`
    if (choice === 'declined') {
      for (const name of ['forke_attribution', 'forke_session', 'forke_device_id']) {
        document.cookie = name + '=' + expired
        if (shared) document.cookie = name + '=' + expired + domain
      }
    }
    currentConsent.current = choice
    setConsent(choice)
    window.dispatchEvent(new Event('forke-analytics-preference'))
  }

  const acceptConsent = () => setPreference('accepted')
  const declineConsent = () => setPreference('declined')

  return (
    <ConsentContext.Provider value={{ consent, acceptConsent, declineConsent }}>
      {children}
    </ConsentContext.Provider>
  )
}

export const useCookieConsent = () => useContext(ConsentContext)
