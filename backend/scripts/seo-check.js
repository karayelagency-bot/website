// Opens every public page of the running site and checks it the way an SEO audit would.
// Usage: start the site, then run: npm run seo:check   (or: npm run seo:check -- https://karayelai.com)
import { SITE_URL, PORT } from '../config.js';
const base = (process.argv[2] || `http://localhost:${PORT}`).replace(/\/+$/, '');
const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').trim();
const one = (h, rx) => h.match(rx)?.[1];

let xml;
try { xml = await (await fetch(`${base}/sitemap.xml`)).text(); } catch { console.error(`Cannot open ${base}. Start the website first with: npm start`); process.exit(1); }
const queue = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname).filter((p) => !p.startsWith('/uploads/'));
const titles = {}, descs = {}, h1s = {}, linked = new Map(), problems = [];
const bad = (p, t) => problems.push(`${p}\n    ${t}`);
let totalH = [0, 0, 0], least = [1e9, ''];

for (const p of queue) {
  const r = await fetch(base + p, { redirect: 'manual' }), h = await r.text();
  if (r.status !== 200) { bad(p, `is in the sitemap but answers ${r.status}`); continue; }
  const title = strip(one(h, /<title>([\s\S]*?)<\/title>/) || ''), desc = strip(one(h, /<meta name="description" content="([^"]*)"/) || '');
  const body = h.slice(h.indexOf('<div id="root">'), h.indexOf('<script type="application/json" id="state">'));
  const heads = [...body.matchAll(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => [+m[1], strip(m[2])]);
  const n1 = heads.filter(([l]) => l === 1);
  heads.forEach(([l]) => { if (l < 4) totalH[l - 1]++; });
  if (n1.length !== 1) bad(p, `has ${n1.length} H1 tags, should be 1`);
  if (heads[0]?.[0] !== 1) bad(p, 'the first heading is not the H1');
  heads.forEach(([l, t], i) => { if (!t) bad(p, `has an empty H${l}`); if (i && l > heads[i - 1][0] + 1) bad(p, `jumps from H${heads[i - 1][0]} to H${l} at "${t}"`); });
  if (title.length < 20 || title.length > 62) bad(p, `title is ${title.length} characters: ${title}`);
  if (desc.length < 80 || desc.length > 162) bad(p, `description is ${desc.length} characters`);
  for (const [map, v, name] of [[titles, title, 'title'], [descs, desc, 'description'], [h1s, n1[0]?.[1], 'H1']]) { if (map[v]) bad(p, `same ${name} as ${map[v]}`); map[v] = p; }
  if (one(h, /<link rel="canonical" href="([^"]*)"/) !== SITE_URL + p) bad(p, 'canonical does not point to itself');
  for (const [, j] of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) try { JSON.parse(j); } catch { bad(p, 'structured data is broken'); }
  if (!h.includes('application/ld+json')) bad(p, 'has no structured data');
  for (const [tag] of body.matchAll(/<img[^>]*>/g)) { if (!/ alt="/.test(tag)) bad(p, `image without alt: ${tag.slice(0, 90)}`); if (!/ width="/.test(tag)) bad(p, `image without width and height: ${tag.slice(0, 90)}`); }
  const main = body.slice(body.indexOf('<main'), body.indexOf('</main>')), words = strip(main.replace(/></g, '> <')).split(/\s+/).length;
  if (words < least[0]) least = [words, p];
  for (const [, u] of body.matchAll(/href="(\/[^"]*)"/g)) { const k = u.replace(/#.*/, '').replace(/&amp;/g, '&'); if (!linked.has(k)) linked.set(k, p); }
}
for (const [u, from] of linked) {
  if (u.startsWith('/admin')) continue;
  const r = await fetch(base + u, { redirect: 'manual' });
  if (r.status !== 200) bad(from, `links to ${u}, which answers ${r.status}`);
}
for (const p of queue) if (p !== '/' && !linked.has(p)) bad(p, 'is not linked from any page');

console.log(`\n${queue.length} pages and ${linked.size} internal links checked.`);
console.log(`H1 tags: ${totalH[0]}   H2 tags: ${totalH[1]}   H3 tags: ${totalH[2]}   Shortest page: ${least[1]} (${least[0]} words)`);
console.log(problems.length ? `\n${problems.length} to fix:\n\n  ${problems.join('\n  ')}\n` : 'No problems found.\n');
process.exit(problems.length ? 1 : 0);
