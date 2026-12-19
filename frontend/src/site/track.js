// Remembers how a visitor arrived, so every inquiry shows which page and campaign produced it.
const KEY = 'karayel_visit';
const read = () => { try { return JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { return {}; } };

export function startTracking(page) {
  if (!read().landing) {
    const utm = [...new URLSearchParams(location.search)].filter(([k]) => /^(utm_|gclid|fbclid)/.test(k)).map(([k, v]) => `${k}=${v}`).join('&');
    const ref = document.referrer && !document.referrer.startsWith(location.origin) ? document.referrer : '';
    try { sessionStorage.setItem(KEY, JSON.stringify({ landing: location.pathname, referrer: ref, utm })); } catch { /* storage is optional */ }
  }
  const id = page.globals.settings.ga4;
  if (id && !page.draft) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id);
    const s = document.createElement('script');
    s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.append(s);
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href]');
    if (!a) return;
    if (a.href.startsWith('tel:')) track('click_call');
    else if (a.href.includes('wa.me')) track('click_whatsapp');
    else if (a.href.startsWith('mailto:')) track('click_email');
  });
}
export const track = (name, params) => window.gtag?.('event', name, params);
export const visitSource = () => ({ ...read(), page: location.pathname });
