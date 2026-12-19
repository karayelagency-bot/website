import { Router } from 'express';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import sharp from 'sharp';
import path from 'node:path';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import slugify from 'slugify';
import * as M from '../models.js';
import { requireUser, requireAdmin } from '../auth.js';
import { cleanDoc } from '../sanitize.js';
import { clearGlobals } from '../site/globals.js';
import { UPLOAD_DIR } from '../config.js';

export const admin = Router();
admin.use(requireUser);

const R = {
  posts: { model: M.Post, sort: '-publishedAt', search: ['title', 'excerpt'], populate: 'category', list: '-body' },
  categories: { model: M.BlogCategory, sort: 'order name', search: ['name'] },
  services: { model: M.Service, sort: 'area kind order', search: ['name', 'slug'], list: 'name slug kind area status updatedAt order h1' },
  pages: { model: M.Page, sort: 'createdAt', search: ['name', 'slug'], list: 'name slug key status updatedAt' },
  cases: { model: M.CaseStudy, sort: 'order', search: ['title', 'client'], list: '-body' },
  testimonials: { model: M.Testimonial, sort: 'order', search: ['name', 'quote'] },
  logos: { model: M.Logo, sort: 'order', search: ['name'] },
  leads: { model: M.Lead, sort: '-createdAt', search: ['name', 'email', 'company', 'message'] },
  redirects: { model: M.Redirect, sort: '-createdAt', search: ['from', 'to'] },
  media: { model: M.Media, sort: '-createdAt', search: ['name', 'alt'] },
  users: { model: M.User, sort: 'email', search: ['email'], adminOnly: true },
};
const RESERVED = ['services', 'blog', 'case-studies', 'admin', 'api', 'uploads', 'assets', 'brand'];
const LOCKED = { services: 'services', blog: 'blog', cases: 'case-studies' };
class Bad extends Error { constructor(m) { super(m); this.status = 400; } }

// ---------- dashboard, media, settings ----------
admin.get('/summary', async (req, res) => {
  const since = new Date(Date.now() - 30 * 864e5);
  const [newLeads, leads30, posts, drafts, recent, topPages] = await Promise.all([
    M.Lead.countDocuments({ status: 'new' }), M.Lead.countDocuments({ createdAt: { $gte: since } }),
    M.Post.countDocuments({ status: 'published' }), M.Post.countDocuments({ status: 'draft' }),
    M.Lead.find().sort('-createdAt').limit(6).lean(),
    M.Lead.aggregate([{ $match: { 'source.page': { $nin: [null, ''] } } }, { $group: { _id: '$source.page', n: { $sum: 1 } } }, { $sort: { n: -1 } }, { $limit: 6 }]),
  ]);
  res.json({ newLeads, leads30, posts, drafts, recent, topPages });
});

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 12 * 1024 * 1024, files: 1 } }).single('file');
admin.post('/upload', upload, async (req, res) => {
  if (!req.file) throw new Bad('Choose an image to upload');
  let meta;
  try { meta = await sharp(req.file.buffer).metadata(); } catch { meta = {}; }
  if (!['jpeg', 'png', 'webp', 'avif', 'heif', 'gif'].includes(meta.format)) throw new Bad('Upload a JPG, PNG, WebP or AVIF image');
  const base = `${slugify(path.parse(req.file.originalname).name, { lower: true, strict: true }).slice(0, 60) || 'image'}-${crypto.randomBytes(3).toString('hex')}`;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const make = (w, name) => sharp(req.file.buffer).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.join(UPLOAD_DIR, name));
  const [big] = await Promise.all([make(1920, `${base}.webp`), make(800, `${base}-800.webp`)]);
  const doc = await M.Media.create({ url: `/uploads/${base}.webp`, small: `/uploads/${base}-800.webp`, alt: String(req.body.alt || '').slice(0, 300), name: req.file.originalname, width: big.width, height: big.height, bytes: big.size });
  res.json(doc);
});

admin.get('/settings', async (req, res) => res.json(await M.Setting.findById('site').lean()));
admin.put('/settings', requireAdmin, async (req, res) => {
  const { _id, ...b } = req.body;
  if (b.ga4 && !/^G-[A-Z0-9]{4,15}$/.test(b.ga4)) throw new Bad('The GA4 ID should look like G-XXXXXXXXXX');
  const d = await M.Setting.findByIdAndUpdate('site', { $set: b }, { upsert: true, returnDocument: 'after', runValidators: true });
  clearGlobals(); res.json(d);
});

admin.get('/leads.csv', async (req, res) => {
  const rows = await M.Lead.find().sort('-createdAt').lean();
  const cell = (v) => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; return `"${s.replace(/"/g, '""')}"`; };
  const cols = ['createdAt', 'status', 'intent', 'name', 'email', 'phone', 'company', 'service', 'preferredTime', 'message', 'notes'];
  const src = ['page', 'landing', 'referrer', 'utm'];
  res.type('text/csv').attachment('inquiries.csv').send(`\uFEFF${[[...cols, ...src].join(','), ...rows.map((r) => [...cols.map((c) => cell(c === 'createdAt' ? r[c].toISOString() : r[c])), ...src.map((c) => cell(r.source?.[c]))].join(','))].join('\r\n')}`);
});

// ---------- generic create / read / update / delete ----------
admin.param('res', (req, res, next, name) => {
  const r = Object.hasOwn(R, name) && R[name];
  if (!r) return res.status(404).json({ error: 'Not found' });
  if (r.adminOnly && req.user.role !== 'admin') return res.status(403).json({ error: 'Only an admin can do this' });
  req.r = r; req.type = name; next();
});

admin.get('/:res', async (req, res) => {
  const { q, status, page = 1 } = req.query, per = 50;
  const find = {};
  if (typeof status === 'string' && status) find.status = status;
  if (typeof q === 'string' && q.trim()) {
    const rx = new RegExp(q.trim().slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    find.$or = req.r.search.map((f) => ({ [f]: rx }));
  }
  const n = Math.max(1, Number(page) || 1);
  let query = req.r.model.find(find).sort(req.r.sort).skip((n - 1) * per).limit(per);
  if (req.r.list) query = query.select(req.r.list);
  if (req.r.populate) query = query.populate(req.r.populate, 'name');
  const [items, total] = await Promise.all([query.lean(), req.r.model.countDocuments(find)]);
  res.json({ items, total, pages: Math.ceil(total / per) });
});
admin.get('/:res/:id', async (req, res) => {
  const d = await req.r.model.findById(req.params.id).lean();
  if (!d) return res.status(404).json({ error: 'This item no longer exists' });
  res.json(d);
});

async function prepare(type, body, existing) {
  const b = cleanDoc({ ...body });
  for (const k of ['_id', '__v', 'createdAt', 'updatedAt', 'key', 'passwordHash', 'tokenVersion']) delete b[k];
  if (typeof b.slug === 'string') b.slug = b.slug.trim().replace(/^\/+|\/+$/g, '').toLowerCase();
  if (type === 'pages') {
    if (existing?.key === 'home') delete b.slug;
    else if (LOCKED[existing?.key]) b.slug = LOCKED[existing.key];
    else if (RESERVED.includes(String(b.slug || '').split('/')[0])) throw new Bad(`The URL cannot start with "${b.slug.split('/')[0]}". That address is already used by the site.`);
    else if (!b.slug) throw new Bad('URL is required');
  }
  if (type === 'posts' && b.slug === 'category') throw new Bad('Choose another URL. "category" is used by the site.');
  if (type === 'services' && b.kind === 'category') {
    const twin = await M.Service.findOne({ kind: 'category', area: b.area, _id: { $ne: existing?._id } });
    if (twin) throw new Bad(`"${twin.name}" is already the main page for that category. Use a new category key.`);
  }
  if (type === 'redirects') {
    for (const k of ['from', 'to']) if (b[k] && !/^(\/(?!\/)|https?:\/\/)/.test(b[k])) b[k] = `/${b[k].replace(/^\/+/, '')}`;
    if (b.from && !b.from.endsWith('/')) b.from += '/';
    if (b.from === b.to) throw new Bad('The old and new addresses are the same');
  }
  if (type === 'users') {
    if (b.password) { if (String(b.password).length < 10) throw new Bad('Use at least 10 characters for the password'); b.passwordHash = await bcrypt.hash(String(b.password), 11); }
    else if (!existing) throw new Bad('Password is required');
    delete b.password;
  }
  return b;
}

admin.post('/:res', async (req, res) => {
  if (['leads', 'media'].includes(req.type)) throw new Bad('This cannot be created here');
  const d = await req.r.model.create(await prepare(req.type, req.body));
  const p = M.pathOf(req.type, d);
  if (p) await M.Redirect.deleteMany({ from: p });
  clearGlobals(); res.status(201).json(d);
});

admin.put('/:res/:id', async (req, res) => {
  const d = await req.r.model.findById(req.params.id);
  if (!d) return res.status(404).json({ error: 'This item no longer exists' });
  const before = M.pathOf(req.type, d);
  const b = await prepare(req.type, req.body, d);
  if (req.type === 'users') {
    if (b.passwordHash) d.tokenVersion += 1;
    if (d.role === 'admin' && b.role === 'editor' && await M.User.countDocuments({ role: 'admin' }) < 2) throw new Bad('Keep at least one admin');
  }
  d.set(b); await d.save();
  const after = M.pathOf(req.type, d);
  if (before && after && before !== after) {
    // The old address keeps working, so rankings and shared links are not lost.
    await M.Redirect.deleteMany({ from: after });
    await M.Redirect.updateMany({ to: before }, { to: after });
    await M.Redirect.updateOne({ from: before }, { to: after }, { upsert: true });
    if (req.type === 'services') await M.Post.updateMany({ relatedService: before.split('/')[2] }, { relatedService: d.slug });
  }
  clearGlobals();
  const out = d.toObject(); delete out.passwordHash;
  res.json({ ...out, redirected: before !== after });
});

admin.delete('/:res/:id', async (req, res) => {
  const d = await req.r.model.findById(req.params.id);
  if (!d) return res.json({ ok: true });
  if (d.key) throw new Bad('This page is part of the site and cannot be deleted. You can set it to draft instead.');
  if (req.type === 'users' && String(d._id) === String(req.user._id)) throw new Bad('You cannot delete your own account');
  if (req.type === 'categories' && await M.Post.countDocuments({ category: d._id })) throw new Bad('Move the articles in this category to another one first');
  if (req.type === 'services' && d.kind === 'category' && await M.Service.countDocuments({ kind: 'service', area: d.area })) throw new Bad('Move or delete the services in this category first');
  await d.deleteOne();
  if (req.type === 'media') for (const u of [d.url, d.small]) await fs.rm(path.join(UPLOAD_DIR, path.basename(u)), { force: true });
  clearGlobals(); res.json({ ok: true });
});

export function apiErrors(err, req, res, _next) {
  if (err.name === 'ValidationError') return res.status(400).json({ error: Object.values(err.errors).map((e) => (e.name === 'CastError' ? `Check the "${e.path}" field` : e.message)).join('. ') });
  if (err.name === 'CastError') return res.status(400).json({ error: 'Check the values and try again' });
  if (err.code === 11000) return res.status(409).json({ error: `Another item already uses that ${Object.keys(err.keyPattern || {})[0] === 'slug' ? 'URL' : Object.keys(err.keyPattern || { value: 1 })[0]}` });
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ error: 'That image is over 12 MB. Upload a smaller one.' });
  if (err.status && err.status < 500) return res.status(err.status).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server. Try again.' });
}
