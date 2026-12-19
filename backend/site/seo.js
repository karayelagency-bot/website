import { SITE_URL, INDEXABLE } from '../config.js';

export const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const abs = (u) => (!u ? undefined : /^https?:/.test(u) ? u : SITE_URL + u);
const plain = (h = '') => h.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const cut = (s, n) => (s.length <= n ? s : `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}…`);
const ld = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

export function titleOf(p) {
  const { doc, globals, pageNo } = p;
  const brand = globals.settings.companyName || 'Karayel AI';
  const base = doc.metaTitle || `${cut(doc.h1 || doc.title || doc.name, 60)} | ${brand}`;
  return pageNo > 1 ? `${base} (page ${pageNo})` : base;
}

/** Title, meta, Open Graph, hreflang and structured data for one page. */
export function headFor(p) {
  const { doc, globals, view, crumbs } = p;
  const s = globals.settings;
  const title = titleOf(p);
  const desc = doc.metaDescription || cut(plain(doc.excerpt || doc.summary || doc.intro || doc.body || ''), 155);
  const url = doc.canonical ? abs(doc.canonical) : SITE_URL + p.path;
  const img = doc.ogImage?.url || doc.cover?.url || doc.image?.url || s.ogImage?.url || '/brand/share.jpg';
  const index = INDEXABLE && !p.noindex && !doc.noindex && !p.draft && p.status === 200;
  const tags = [
    `<title>${esc(title)}</title>`,
    desc && `<meta name="description" content="${esc(desc)}">`,
    `<meta name="robots" content="${index ? 'index, follow, max-image-preview:large' : 'noindex, follow'}">`,
    p.status === 200 && `<link rel="canonical" href="${esc(url)}">`,
    ...(doc.alternates || []).filter((a) => a.hreflang && a.path).map((a) => `<link rel="alternate" hreflang="${esc(a.hreflang)}" href="${esc(abs(a.path))}">`),
    `<meta property="og:site_name" content="${esc(s.companyName)}">`,
    `<meta property="og:type" content="${view === 'post' ? 'article' : 'website'}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    desc && `<meta property="og:description" content="${esc(desc)}">`,
    p.status === 200 && `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:image" content="${esc(abs(img))}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    s.gscVerification && `<meta name="google-site-verification" content="${esc(s.gscVerification)}">`,
  ];
  if (p.status === 200) tags.push(`<script type="application/ld+json">${ld({ '@context': 'https://schema.org', '@graph': graph(p, { title, desc, url, img }) })}</script>`);
  return tags.filter(Boolean).join('\n    ');
}

function graph(p, { title, desc, url, img }) {
  const { doc, globals, view, crumbs, data } = p;
  const s = globals.settings;
  const org = `${SITE_URL}/#organization`;
  const out = [
    {
      '@type': 'ProfessionalService', '@id': org, name: s.companyName, url: `${SITE_URL}/`,
      logo: `${SITE_URL}/brand/icon-512.png`, image: `${SITE_URL}/brand/share.jpg`, email: s.email, telephone: s.phonePK || s.phoneUS,
      ...(s.street && { address: { '@type': 'PostalAddress', streetAddress: s.street, addressLocality: s.city, addressRegion: s.region, postalCode: s.postalCode, addressCountry: s.countryCode } }),
      ...(s.mapUrl && { hasMap: s.mapUrl }),
      ...(s.phoneUS && { contactPoint: [{ '@type': 'ContactPoint', contactType: 'sales', telephone: s.phoneUS, areaServed: 'US' }] }),
      sameAs: [s.instagram, s.facebook, s.linkedin, s.otherSocial].filter(Boolean),
    },
    { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: s.companyName, publisher: { '@id': org } },
  ];
  if (crumbs.length) out.push({
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: SITE_URL + c.path })),
  });
  if (view === 'service') out.push({ '@type': 'Service', name: doc.name, serviceType: doc.name, description: desc, url, provider: { '@id': org } });
  if (view === 'post') out.push({
    '@type': 'BlogPosting', headline: doc.title, description: desc, url, mainEntityOfPage: url, image: abs(img),
    datePublished: doc.publishedAt, dateModified: doc.updatedAt > doc.publishedAt ? doc.updatedAt : doc.publishedAt,
    articleSection: doc.category?.name, wordCount: data.words,
    author: { '@type': 'Organization', name: doc.author, '@id': org }, publisher: { '@id': org },
  });
  if (!['service', 'post'].includes(view)) out.push({ '@type': view === 'contact' ? 'ContactPage' : view === 'blog' ? 'CollectionPage' : 'WebPage', url, name: title, description: desc, isPartOf: { '@id': `${SITE_URL}/#website` } });
  const faqs = [...(doc.faqs || []), ...(doc.sections || []).filter((x) => x.layout === 'faq' && !x.hidden).flatMap((x) => x.items.map((i) => ({ q: i.title, a: i.text })))].filter((f) => f.q && f.a);
  if (faqs.length) out.push({ '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
  return out;
}
