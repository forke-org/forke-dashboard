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

import Script from 'next/script'

export function CookieConsentBanner() {
  return <>
    <link rel="stylesheet" href="/cookie-preferences.css" />
    <Script src="/cookie-preferences.js" strategy="afterInteractive" />
  </>
}
