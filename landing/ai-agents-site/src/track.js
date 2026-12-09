/* Measurement. The IDs come from the build environment (netlify.toml), so turning a tool on needs no code change:
     VITE_GTM_ID          Google Tag Manager container, e.g. GTM-XXXXXXX (if set, GA4 is configured inside GTM)
     VITE_GA4_ID          GA4 measurement ID, e.g. G-XXXXXXXXXX (used directly only when there is no GTM)
     VITE_META_PIXEL_ID   Meta Pixel ID, digits only
   Nothing loads on localhost or inside the claude.ai preview, so tests never reach the reports.
   Every event also goes to window.dataLayer, so GTM can pick up any of them as a trigger. */
const GTM = import.meta.env.VITE_GTM_ID || ''
const GA4 = import.meta.env.VITE_GA4_ID || ''
const PIXEL = import.meta.env.VITE_META_PIXEL_ID || ''

export const isLive = () => /^https?:$/.test(window.location.protocol) && !/claude|localhost|127\.0\.0\.1/.test(window.location.hostname)

const addScript = (src) => {
  const s = document.createElement('script')
  s.async = true
  s.src = src
  document.head.appendChild(s)
}

export function initTracking() {
  window.dataLayer = window.dataLayer || []
  if (!isLive()) return
  if (GTM) {
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
    addScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM)}`)
  } else if (GA4) {
    window.gtag = function gtag() { window.dataLayer.push(arguments) }
    window.gtag('js', new Date())
    window.gtag('config', GA4)
    addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4)}`)
  }
  if (PIXEL) {
    /* eslint-disable */
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [] }(window, document)
    /* eslint-enable */
    addScript('https://connect.facebook.net/en_US/fbevents.js')
    window.fbq('init', PIXEL)
    window.fbq('track', 'PageView')
  }
  // Clicks worth knowing about, caught in one place: phone calls and every button that opens the fit check.
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]')
    if (!a) return
    const href = a.getAttribute('href')
    const place = a.closest('section')?.id || (a.closest('header') ? 'nav' : 'mobile_bar')
    if (href.startsWith('tel:')) track('phone_click', { place })
    else if (href === '#quiz') track('cta_click', { label: a.textContent.trim().slice(0, 60), place })
  }, true)
}

// Meta gets the standard events it optimises for; the rest go as custom events.
const META = { generate_lead: 'Lead', phone_click: 'Contact' }

export function track(name, params = {}) {
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({ event: name, ...params })
  if (!isLive()) return
  if (!GTM && window.gtag) window.gtag('event', name, params)
  if (window.fbq) {
    try {
      if (META[name]) window.fbq('track', META[name], params)
      else window.fbq('trackCustom', name, params)
    } catch { /* pixel not ready */ }
  }
}
