import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { FRONTEND, DEV, PORT, SITE_URL, UPLOAD_DIR, JWT_SECRET, INDEXABLE, HTTPS } from './config.js';
import { connect } from './db.js';
import { api } from './routes/public.js';
import { admin, apiErrors } from './routes/admin.js';
import { sameOrigin, currentUser } from './auth.js';
import { resolve, findRedirect, allUrls, notFound } from './site/resolve.js';
import { getGlobals } from './site/globals.js';
import { headFor, esc } from './site/seo.js';

if (JWT_SECRET.length < 32) { console.error('\nThe site is not set up yet. Run: npm run setup\n'); process.exit(1); }
const dist = path.join(FRONTEND, 'dist');
if (!DEV && !fs.existsSync(path.join(dist, 'server/entry-server.js'))) { console.error(`\nThe frontend has not been built yet. In ${FRONTEND} run: npm install && npm run build\n`); process.exit(1); }
await connect();

const app = express();
app.disable('x-powered-by');
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY) || 1);
const ga = ['https://www.googletagmanager.com', 'https://*.google-analytics.com', 'https://*.analytics.google.com'];
app.use(helmet({
  contentSecurityPolicy: DEV ? false : { useDefaults: false, directives: {
    defaultSrc: ["'self'"], scriptSrc: ["'self'", "'inline-speculation-rules'", ga[0]], styleSrc: ["'self'", "'unsafe-inline'"],
    imgSrc: ["'self'", 'data:', 'blob:', 'https:'], connectSrc: ["'self'", ...ga], fontSrc: ["'self'", 'data:'],
    objectSrc: ["'none'"], baseUri: ["'self'"], formAction: ["'self'"], frameAncestors: ["'self'"],
  } },
  strictTransportSecurity: HTTPS, crossOriginEmbedderPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
}));
app.use(compression());
app.use(cookieParser());

// ---------- API ----------
app.use('/api', (req, res, next) => { res.set({ 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }); next(); }, sameOrigin, express.json({ limit: '3mb' }));
app.use('/api/admin', admin);
app.use('/api', api, (req, res) => res.status(404).json({ error: 'Not found' }), apiErrors);

// ---------- files ----------
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '1y', immutable: true, index: false, fallthrough: false }));
if (!DEV) {
  app.use('/assets', express.static(path.join(dist, 'client/assets'), { maxAge: '1y', immutable: true, fallthrough: false }));
  app.use(express.static(path.join(dist, 'client'), { maxAge: '7d', index: false, redirect: false, extensions: false, setHeaders: (r, f) => f.endsWith('.html') && r.status(404) }));
}
app.get('/robots.txt', (req, res) => res.type('text/plain').send(INDEXABLE
  ? `User-agent: *\nDisallow: /api/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
  : 'User-agent: *\nDisallow: /\n'));
app.get('/sitemap.xml', async (req, res) => {
  const urls = await allUrls();
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.map((u) => `  <url><loc>${esc(SITE_URL + u.path)}</loc><lastmod>${new Date(u.lastmod).toISOString()}</lastmod>${u.image ? `<image:image><image:loc>${esc(u.image.startsWith('/') ? SITE_URL + u.image : u.image)}</image:loc></image:image>` : ''}</url>`).join('\n')}\n</urlset>\n`);
});

// ---------- pages ----------
let vite, template, adminHtml, render;
if (DEV) {
  // Uses the copy of Vite installed in the frontend folder.
  const { createServer } = await import(pathToFileURL(path.join(FRONTEND, 'node_modules/vite/dist/node/index.js')).href);
  vite = await createServer({ root: FRONTEND, configFile: path.join(FRONTEND, 'vite.config.js'), server: { middlewareMode: true }, appType: 'custom' });
  app.use(vite.middlewares);
} else {
  const font = fs.readdirSync(path.join(dist, 'client/assets')).find((f) => /^archivo-latin-wdth-normal.*\.woff2$/.test(f));
  template = fs.readFileSync(path.join(dist, 'client/index.html'), 'utf8')
    .replace('<!--preload-->', font ? `<link rel="preload" href="/assets/${font}" as="font" type="font/woff2" crossorigin>` : '');
  adminHtml = fs.readFileSync(path.join(dist, 'client/admin.html'), 'utf8');
  ({ render } = await import(pathToFileURL(path.join(dist, 'server/entry-server.js')).href));
}

app.get(['/admin', '/admin/{*rest}'], async (req, res) => {
  const html = DEV ? await vite.transformIndexHtml(req.originalUrl, fs.readFileSync(path.join(FRONTEND, 'admin.html'), 'utf8')) : adminHtml;
  res.set({ 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store' }).type('html').send(html);
});

async function send(res, page, url) {
  let t = template, r = render;
  if (DEV) {
    t = await vite.transformIndexHtml(url, fs.readFileSync(path.join(FRONTEND, 'index.html'), 'utf8'));
    ({ render: r } = await vite.ssrLoadModule('/src/entry-server.jsx'));
  }
  const state = JSON.stringify(page).replace(/</g, '\\u003c');
  const html = t
    .replace('<!--lang-->', () => esc(page.doc.lang || 'en'))
    .replace('<!--head-->', () => headFor(page))
    .replace('<!--app-->', () => r(page))
    .replace('<!--state-->', () => `<script type="application/json" id="state">${state}</script>`);
  res.status(page.status).set('Cache-Control', page.draft ? 'private, no-store' : 'no-cache').type('html').send(html);
}

app.get('/{*path}', async (req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(req.path); } catch { pathname = '/404/'; }
  if (/\.[a-z0-9]{2,5}$/i.test(pathname)) return res.status(404).type('text/plain').send('Not found');
  // One address per page: lowercase, single slashes, always a trailing slash.
  const tidy = `/${pathname.toLowerCase().split('/').filter(Boolean).join('/')}/`.replace('//', '/');
  const qs = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
  const moved = await findRedirect(tidy);
  if (moved) return res.redirect(301, moved + (moved.includes('?') ? '' : qs));
  if (tidy !== pathname) return res.redirect(301, encodeURI(tidy) + qs);
  const preview = 'preview' in req.query && !!(await currentUser(req));
  await send(res, await resolve(tidy, req.query, { preview }), req.originalUrl);
});

app.use(async (err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.status === 404) return send(res, notFound(await getGlobals()), req.originalUrl);
  vite?.ssrFixStacktrace(err);
  console.error(err);
  res.status(500).type('html').send('<h1>This page could not load</h1><p>Please refresh in a moment.</p>');
});

app.listen(PORT, () => console.log(`\n  Website  http://localhost:${PORT}/\n  Admin    http://localhost:${PORT}/admin/\n`))
  .on('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `\nPort ${PORT} is already in use. Change PORT in the .env file and start again.\n` : e); process.exit(1); });
