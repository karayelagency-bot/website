import { Service, Page, Post, BlogCategory, CaseStudy, Testimonial, Logo, Redirect, pathOf } from '../models.js';
import { getGlobals } from './globals.js';
import slugify from 'slugify';

const PER_PAGE = 9;
const plain = (html = '') => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const readingTime = (html) => Math.max(1, Math.round(plain(html).split(' ').length / 220));

// Adds ids to the H2s of an article and returns them as a table of contents.
export function withToc(html = '') {
  const toc = [], seen = {};
  const out = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, inner) => {
    const text = plain(inner).replace(/&amp;/g, '&');
    let id = slugify(text, { lower: true, strict: true }) || 'section';
    seen[id] = (seen[id] || 0) + 1;
    if (seen[id] > 1) id += `-${seen[id]}`;
    toc.push({ id, text });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  return { html: out, toc };
}

const postCard = (p) => ({
  title: p.title, path: pathOf('posts', p), excerpt: p.excerpt, cover: p.cover, slug: p.slug,
  category: p.category && { name: p.category.name, color: p.category.color, path: pathOf('categories', p.category) },
  publishedAt: p.publishedAt, minutes: readingTime(p.body), author: p.author,
});
const caseCard = (c) => ({ title: c.title, path: pathOf('cases', c), client: c.client, area: c.area, summary: c.summary, cover: c.cover, results: c.results, slug: c.slug });
const live = () => ({ status: 'published', publishedAt: { $lte: new Date() } });
const clean = (o) => JSON.parse(JSON.stringify(o));

async function feedsFor(sections) {
  const has = (l) => sections.some((s) => s.layout === l && !s.hidden);
  const [cases, testimonials, logos] = await Promise.all([
    has('cases') ? CaseStudy.find({ status: 'published' }).sort('order').limit(4).lean() : [],
    has('testimonials') ? Testimonial.find({ status: 'published' }).sort('order').limit(6).lean() : [],
    has('trust') ? Logo.find({ status: 'published' }).sort('order').lean() : [],
  ]);
  return { cases: cases.map(caseCard), testimonials, logos };
}

/** Turns a URL into everything needed to draw that page. */
export async function resolve(pathname, query = {}, { preview = false } = {}) {
  const globals = await getGlobals();
  const vis = preview ? {} : { status: 'published' };
  const home = { name: 'Home', path: '/' };
  const link = (k) => globals.links[k] || { name: k, path: '/' };
  const done = (view, doc, type, data, crumbs = [], extra = {}) => clean({
    status: 200, view, doc, data, globals,
    path: extra.path || pathOf(type, doc),
    crumbs: crumbs.length ? [home, ...crumbs] : [],
    draft: doc.status === 'draft', noindex: !!extra.noindex, pageNo: extra.pageNo || 1,
  });

  const parts = pathname.split('/').filter(Boolean);

  if (parts[0] === 'services' && parts.length === 2) {
    const d = await Service.findOne({ slug: parts[1], ...vis }).lean();
    if (d) {
      const area = globals.areas.find((a) => a.area === d.area) || null;
      const me = { name: d.name, path: pathOf('services', d) };
      const posts = await Post.find({ ...live(), relatedService: d.kind === 'category' ? { $in: [d.slug, ...(area?.services || []).map((s) => s.path.split('/')[2])] } : d.slug })
        .sort('-publishedAt').limit(2).populate('category').lean();
      return done('service', d, 'services', { area, posts: posts.map(postCard) },
        [link('services'), ...(d.kind === 'service' && area ? [{ name: area.name, path: area.path }] : []), me]);
    }
  }

  if (parts[0] === 'blog' && parts.length === 3 && parts[1] === 'category') {
    const c = await BlogCategory.findOne({ slug: parts[2] }).lean();
    if (c) return blogIndex(c);
  }
  if (parts[0] === 'blog' && parts.length === 2) {
    const p = await Post.findOne({ slug: parts[1], ...(preview ? {} : live()) }).populate('category').lean();
    if (p) {
      const more = await Post.find({ ...live(), _id: { $ne: p._id } }).sort('-publishedAt').limit(12).populate('category').lean();
      const same = (x) => String(x.category?._id) === String(p.category?._id);
      const related = [...more.filter(same), ...more.filter((x) => !same(x))].slice(0, 3).map(postCard);
      const { html, toc } = withToc(p.body);
      const svc = p.relatedService && globals.areas.flatMap((a) => [a, ...a.services]).find((s) => s.path === `/services/${p.relatedService}/`);
      return done('post', { ...p, body: html }, 'posts', { toc, related, card: postCard(p), service: svc || null, words: plain(p.body).split(' ').length },
        [link('blog'), ...(p.category ? [{ name: p.category.name, path: pathOf('categories', p.category) }] : []), { name: p.title, path: pathOf('posts', p) }]);
    }
  }
  if (parts[0] === 'case-studies' && parts.length === 2) {
    const c = await CaseStudy.findOne({ slug: parts[1], ...vis }).lean();
    if (c) {
      const more = await CaseStudy.find({ status: 'published', _id: { $ne: c._id } }).sort('order').limit(3).lean();
      const area = globals.areas.find((a) => a.area === c.area) || null;
      return done('case', c, 'cases', { more: more.map(caseCard), area }, [link('cases'), { name: c.title, path: pathOf('cases', c) }]);
    }
  }

  const page = await Page.findOne({ ...(parts.length ? { slug: parts.join('/'), key: { $ne: 'home' } } : { key: 'home' }), ...vis }).lean();
  if (page) {
    if (page.key === 'blog') return blogIndex(null, page);
    const feeds = await feedsFor(page.sections);
    const crumbs = page.key === 'home' ? [] : [{ name: page.name, path: pathOf('pages', page) }];
    if (page.key === 'cases') {
      const cases = (await CaseStudy.find({ status: 'published' }).sort('order').lean()).map(caseCard);
      return done('cases', page, 'pages', { ...feeds, cases }, crumbs, { noindex: !cases.length });
    }
    if (page.key === 'contact') return done('contact', page, 'pages', { ...feeds, intent: query.for === 'consultation' ? 'consultation' : 'quote' }, crumbs);
    return done('page', page, 'pages', feeds, crumbs);
  }

  return notFound(globals);

  async function blogIndex(category, page) {
    page ||= await Page.findOne({ key: 'blog' }).lean();
    const q = typeof query.q === 'string' ? query.q.trim().slice(0, 80) : '';
    const no = Math.max(1, parseInt(query.page, 10) || 1);
    const rx = q && new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const find = { ...live(), ...(category && { category: category._id }), ...(rx && { $or: [{ title: rx }, { excerpt: rx }, { body: rx }] }) };
    const [total, posts] = await Promise.all([
      Post.countDocuments(find),
      Post.find(find).sort('-publishedAt').skip((no - 1) * PER_PAGE).limit(PER_PAGE).populate('category').lean(),
    ]);
    const pages = Math.max(1, Math.ceil(total / PER_PAGE));
    if (no > pages) return notFound(globals);
    const doc = category ? { ...category, h1: category.h1 || `${category.name} articles` } : page;
    const me = { name: doc.name, path: category ? pathOf('categories', category) : pathOf('pages', page) };
    return done('blog', doc, category ? 'categories' : 'pages', { posts: posts.map(postCard), pages, pageNo: no, q, total, category: category ? me.path : null, base: me.path },
      category ? [link('blog'), me] : [me], { pageNo: no, noindex: !!q || (category && !total), path: me.path + (no > 1 ? `?page=${no}` : '') });
  }
}

export const notFound = (globals) => clean({ status: 404, view: 'notFound', doc: { h1: 'This page has moved or never existed' }, data: {}, globals, path: '', crumbs: [], noindex: true, pageNo: 1 });

export async function findRedirect(pathname) {
  const r = await Redirect.findOne({ from: pathname }).lean();
  return r?.to || null;
}

/** Every public, indexable URL. Used by the sitemap and the SEO checker. */
export async function allUrls() {
  const [services, pages, cats, posts, cases] = await Promise.all([
    Service.find({ status: 'published', noindex: { $ne: true } }).lean(),
    Page.find({ status: 'published', noindex: { $ne: true } }).lean(),
    BlogCategory.find({ noindex: { $ne: true } }).lean(),
    Post.find({ ...live(), noindex: { $ne: true } }).lean(),
    CaseStudy.find({ status: 'published', noindex: { $ne: true } }).lean(),
  ]);
  const used = new Set(posts.map((p) => String(p.category)));
  const row = (type) => (d) => ({ path: pathOf(type, d), lastmod: d.updatedAt, image: (d.cover || d.image)?.url });
  return [
    ...pages.filter((p) => p.key !== 'cases' || cases.length).map(row('pages')),
    ...services.map(row('services')),
    ...cats.filter((c) => used.has(String(c._id))).map(row('categories')),
    ...posts.map(row('posts')), ...cases.map(row('cases')),
  ];
}
