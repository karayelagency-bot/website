import { Setting, Service, Page, BlogCategory, pathOf } from '../models.js';

let cache = null;
export const clearGlobals = () => { cache = null; };

// Navigation, company details and links used on every page.
export async function getGlobals() {
  if (cache) return cache;
  const [settings, services, pages, cats] = await Promise.all([
    Setting.findById('site').lean(),
    Service.find({ status: 'published' }).sort('order name').select('kind area color name slug summary order image').lean(),
    Page.find({ key: { $exists: true } }).select('key name slug status').lean(),
    BlogCategory.find().sort('order name').select('name slug color').lean(),
  ]);
  const s = { ...(settings || {}) };
  delete s.createdAt; delete s.updatedAt; delete s.__v; delete s._id; delete s.contentVersion;
  const areas = services.filter((x) => x.kind === 'category').map((c) => ({
    area: c.area, name: c.name, summary: c.summary, color: c.color, image: c.image, path: pathOf('services', c),
    services: services.filter((x) => x.kind === 'service' && x.area === c.area)
      .map((x) => ({ name: x.name, summary: x.summary, image: x.image, path: pathOf('services', x) })),
  }));
  const links = Object.fromEntries(pages.filter((p) => p.status === 'published').map((p) => [p.key, { name: p.name, path: pathOf('pages', p) }]));
  cache = { settings: s, areas, links, blogCategories: cats.map((c) => ({ id: String(c._id), name: c.name, color: c.color, path: pathOf('categories', c) })) };
  return cache;
}
