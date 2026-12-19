// Fills an empty database with the starting content. Anything you already have is left alone.
// "npm run seed -- --reset" restores the original pages, services and articles (inquiries are kept).
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connect } from '../db.js';
import * as M from '../models.js';
import { cleanDoc } from '../sanitize.js';
import { services } from '../seed/services.js';
import { pages, cases, settings } from '../seed/pages.js';
import { categories, posts } from '../seed/posts.js';

await connect();
const reset = process.argv.includes('--reset');
const put = async (Model, rows, label) => {
  if (reset) await Model.deleteMany({});
  else if (await Model.countDocuments()) return console.log(`  ${label}: already there, left unchanged`);
  await Model.create(rows.map((r) => cleanDoc({ ...r })), { ordered: true });
  console.log(`  ${label}: ${rows.length} added`);
};
for (const model of Object.values(mongoose.models)) await model.init();

const VERSION = 5;
const site = await M.Setting.findById('site').lean();
const was = site?.contentVersion || 1;
if (site && !reset && was < VERSION && await M.Page.countDocuments()) {
  const fresh = (key) => pages.find((p) => p.key === key);
  if (was < 2) {
    // Version 2: a new About Us page.
    const about = await M.Page.findOne({ key: 'about' });
    if (about) { const { slug, status, ...rest } = cleanDoc({ ...fresh('about') }); about.set(rest); await about.save(); }
    console.log('  Updated: the About Us page');
  }
  // Versions 3 and 4: real photos in the light style. Only empty slots, the old 3D drawings and the
  // retired dark photos are replaced. Pictures you uploaded yourself always stay.
  const RETIRED = ['boxes-stacked', 'charts-pencil', 'bag-card-phone', 'code-monitor', 'screens-dark', 'charts-hand', 'map-phone', 'leather-coats', 'beauty', 'pet-shop'];
  const empty = (img) => !img?.url || img.url.startsWith('/art/') || RETIRED.some((r) => img.url === `/photos/${r}.webp`);
  let n = 0;
  for (const seedDoc of services) {
    const d = await M.Service.findOne({ slug: seedDoc.slug });
    if (d && empty(d.image) && seedDoc.image) { d.image = seedDoc.image; await d.save(); n++; }
  }
  for (const seedDoc of pages) {
    const d = await M.Page.findOne({ key: seedDoc.key });
    if (!d) continue;
    if (d.key === 'home' && d.image?.url?.startsWith('/art/')) d.image = undefined;
    else if (empty(d.image) && seedDoc.image) d.image = seedDoc.image;
    for (const sec of d.sections) for (const it of sec.items || []) {
      const match = seedDoc.sections.flatMap((x) => x.items || []).find((x) => x.title === it.title && x.image);
      if (match && empty(it.image)) it.image = match.image;
    }
    d.markModified('sections'); await d.save(); n++;
  }
  for (const [Model, list, field] of [[M.Post, posts, 'cover'], [M.CaseStudy, cases, 'cover']]) for (const seedDoc of list) {
    const d = await Model.findOne({ slug: seedDoc.slug });
    if (d && empty(d[field]) && seedDoc[field]) { d[field] = seedDoc[field]; await d.save(); n++; }
  }
  console.log(`  Updated: photos refreshed on ${n} pages, services and articles`);
}

if (reset || !site) await M.Setting.findByIdAndUpdate('site', { $set: settings }, { upsert: true });
await M.Setting.updateOne({ _id: 'site' }, { $set: { contentVersion: VERSION } });
await put(M.Service, services, 'Services');
await put(M.Page, pages, 'Pages');
await put(M.CaseStudy, cases, 'Case studies');
await put(M.BlogCategory, categories, 'Blog categories');
const ids = Object.fromEntries((await M.BlogCategory.find().lean()).map((c) => [c.slug, c._id]));
await put(M.Post, posts.map(({ daysAgo, category, ...p }) => ({ ...p, category: ids[category], status: 'published', publishedAt: new Date(Date.now() - daysAgo * 864e5) })), 'Articles');

const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!(await M.User.countDocuments())) {
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) { console.error('\nSet ADMIN_EMAIL and ADMIN_PASSWORD in .env, then run "npm run seed" again.\n'); process.exit(1); }
  await M.User.create({ email: ADMIN_EMAIL, name: 'Admin', role: 'admin', passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 11) });
  console.log(`
  Your admin login
    Email     ${ADMIN_EMAIL}
    Password  ${ADMIN_PASSWORD}
  (Also saved in the .env file. Change it in the admin panel under "My account".)`);
} else console.log('\n  Your admin login has not changed. Forgot the password? Use: npm run password');
console.log('\n  Ready. Start the website with: npm start\n');
await mongoose.disconnect();
