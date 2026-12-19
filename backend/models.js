import mongoose from 'mongoose';
const { Schema } = mongoose;

const slugRule = {
  type: String, trim: true, lowercase: true,
  match: [/^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/, 'The URL may only contain lowercase letters, numbers and hyphens'],
};
const Img = new Schema({ url: String, small: String, alt: { type: String, default: '' }, width: Number, height: Number }, { _id: false });
const Item = new Schema({ title: String, text: String, linkLabel: String, linkUrl: String, image: Img }, { _id: false });
const Faq = new Schema({ q: String, a: String }, { _id: false });
const Alt = new Schema({ hreflang: String, path: String }, { _id: false });

const seo = {
  metaTitle: { type: String, trim: true },
  metaDescription: { type: String, trim: true },
  canonical: { type: String, trim: true },
  ogImage: Img,
  noindex: { type: Boolean, default: false },
  alternates: [Alt],
};
const status = { type: String, enum: ['draft', 'published'], default: 'draft', index: true };
const need = (label) => [true, `${label} is required`];
const opts = { timestamps: true };

export const Service = mongoose.model('Service', new Schema({
  kind: { type: String, enum: ['category', 'service'], default: 'service' },
  area: { type: String, required: need('Category'), trim: true, lowercase: true, index: true },
  color: String,
  name: { type: String, required: need('Name'), trim: true },
  slug: { ...slugRule, required: need('URL'), unique: true },
  h1: { type: String, required: need('H1 heading'), trim: true },
  intro: String, summary: String, image: Img,
  includesHeading: String, includes: [Item],
  body: String,
  stepsHeading: String, steps: [Item],
  faqs: [Faq],
  order: { type: Number, default: 0 },
  status, ...seo,
}, opts));

const Section = new Schema({
  layout: { type: String, default: 'text' },
  heading: String, text: String, body: String,
  items: [Item], buttonLabel: String, buttonUrl: String, image: Img,
  hidden: { type: Boolean, default: false },
}, { _id: false });

export const Page = mongoose.model('Page', new Schema({
  key: { type: String, index: true }, // set on built-in pages only
  name: { type: String, required: need('Page name'), trim: true },
  slug: { ...slugRule, unique: true, sparse: true },
  h1: { type: String, required: need('H1 heading'), trim: true },
  intro: String, image: Img,
  sections: [Section],
  lang: { type: String, default: 'en' },
  status, ...seo,
}, opts));

export const BlogCategory = mongoose.model('BlogCategory', new Schema({
  name: { type: String, required: need('Name'), trim: true },
  slug: { ...slugRule, required: need('URL'), unique: true },
  h1: String, intro: String, color: String,
  order: { type: Number, default: 0 }, ...seo,
}, opts));

export const Post = mongoose.model('Post', new Schema({
  title: { type: String, required: need('Title'), trim: true },
  slug: { ...slugRule, required: need('URL'), unique: true },
  category: { type: Schema.Types.ObjectId, ref: 'BlogCategory', required: need('Category'), index: true },
  excerpt: String, body: String, cover: Img,
  author: { type: String, default: 'Karayel AI team' },
  relatedService: String,
  faqs: [Faq],
  publishedAt: { type: Date, default: Date.now, index: true },
  status, ...seo,
}, opts));

export const CaseStudy = mongoose.model('CaseStudy', new Schema({
  title: { type: String, required: need('Title'), trim: true },
  slug: { ...slugRule, required: need('URL'), unique: true },
  client: String, area: String, summary: String, cover: Img,
  results: [new Schema({ value: String, label: String }, { _id: false })],
  body: String, url: String,
  order: { type: Number, default: 0 }, status, ...seo,
}, opts));

export const Testimonial = mongoose.model('Testimonial', new Schema({
  quote: { type: String, required: need('Quote') },
  name: { type: String, required: need('Client name') },
  role: String, sourceUrl: String,
  order: { type: Number, default: 0 }, status,
}, opts));

export const Logo = mongoose.model('Logo', new Schema({
  name: { type: String, required: need('Name') },
  type: { type: String, enum: ['client', 'certification', 'partner', 'achievement'], default: 'client' },
  image: Img, url: String,
  order: { type: Number, default: 0 }, status,
}, opts));

export const Lead = mongoose.model('Lead', new Schema({
  intent: { type: String, enum: ['quote', 'consultation'], default: 'quote' },
  name: String, email: String, phone: String, company: String,
  service: String, preferredTime: String, message: String,
  source: { page: String, landing: String, referrer: String, utm: String },
  status: { type: String, enum: ['new', 'contacted', 'qualified', 'won', 'lost'], default: 'new', index: true },
  notes: String,
}, opts));

export const Redirect = mongoose.model('Redirect', new Schema({
  from: { type: String, required: need('Old path'), unique: true, trim: true },
  to: { type: String, required: need('New path'), trim: true },
}, opts));

export const Media = mongoose.model('Media', new Schema({ url: String, small: String, alt: String, name: String, width: Number, height: Number, bytes: Number }, opts));

export const Setting = mongoose.model('Setting', new Schema({
  _id: { type: String, default: 'site' },
  companyName: String, legalName: String, footerText: String,
  phoneUS: String, phonePK: String, whatsapp: String, email: String,
  street: String, city: String, region: String, postalCode: String, country: String, countryCode: String,
  hours: String, mapUrl: String,
  instagram: String, facebook: String, linkedin: String, otherSocial: String,
  contentVersion: Number,
  ga4: String, gscVerification: String, ogImage: Img,
}, opts));

export const User = mongoose.model('User', new Schema({
  email: { type: String, required: need('Email'), unique: true, lowercase: true, trim: true, match: [/^\S+@\S+\.\S+$/, 'Enter a valid email'] },
  name: String,
  passwordHash: { type: String, select: false },
  role: { type: String, enum: ['admin', 'editor'], default: 'editor' },
  tokenVersion: { type: Number, default: 0 },
}, opts));

export const pathOf = (type, d) => ({
  services: `/services/${d.slug}/`,
  pages: d.key === 'home' ? '/' : `/${d.slug}/`,
  posts: `/blog/${d.slug}/`,
  categories: `/blog/category/${d.slug}/`,
  cases: `/case-studies/${d.slug}/`,
})[type];
