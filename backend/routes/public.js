import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { rateLimit } from 'express-rate-limit';
import { User, Lead } from '../models.js';
import { signIn, signOut, requireUser } from '../auth.js';
import { notifyLead } from '../mail.js';

export const api = Router();
const limit = (minutes, max, error, extra) => rateLimit({ ...extra, windowMs: minutes * 60e3, limit: max, standardHeaders: true, legacyHeaders: false, message: { error } });
const str = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
const DUMMY = bcrypt.hashSync('no-such-user', 11);

api.post('/auth/login', limit(15, 10, 'Too many attempts. Try again in 15 minutes.', { skipSuccessfulRequests: true }), async (req, res) => {
  const email = str(req.body?.email, 200).toLowerCase(), password = typeof req.body?.password === 'string' ? req.body.password : '';
  const user = email && await User.findOne({ email }).select('+passwordHash');
  const ok = await bcrypt.compare(password, user?.passwordHash || DUMMY);
  if (!user || !ok) return res.status(401).json({ error: 'That email and password do not match' });
  signIn(res, user);
  res.json({ email: user.email, name: user.name, role: user.role });
});
api.post('/auth/logout', (req, res) => { signOut(res); res.json({ ok: true }); });
api.get('/auth/me', requireUser, (req, res) => res.json({ email: req.user.email, name: req.user.name, role: req.user.role }));
api.post('/auth/password', requireUser, limit(15, 10, 'Too many attempts. Try again in 15 minutes.'), async (req, res) => {
  const { current, next } = req.body || {};
  if (typeof next !== 'string' || next.length < 10) return res.status(400).json({ error: 'Use at least 10 characters for the new password' });
  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!(await bcrypt.compare(String(current || ''), user.passwordHash))) return res.status(400).json({ error: 'Your current password is not correct' });
  user.passwordHash = await bcrypt.hash(next, 11);
  user.tokenVersion += 1; // signs out every other device
  await user.save();
  signIn(res, user);
  res.json({ ok: true });
});

api.post('/leads', limit(60, 8, 'Too many messages from this connection. Please call or WhatsApp us instead.', { skipFailedRequests: true }), async (req, res) => {
  const b = req.body || {};
  const lead = {
    intent: b.intent === 'consultation' ? 'consultation' : 'quote',
    name: str(b.name, 120), email: str(b.email, 200), phone: str(b.phone, 40), company: str(b.company, 160),
    service: str(b.service, 120), preferredTime: str(b.preferredTime, 120), message: str(b.message, 4000),
    source: { page: str(b.source?.page, 300), landing: str(b.source?.landing, 300), referrer: str(b.source?.referrer, 300), utm: str(b.source?.utm, 400) },
  };
  const errors = {};
  if (!lead.name) errors.name = 'Enter your name';
  if (!/^\S+@\S+\.\S+$/.test(lead.email)) errors.email = 'Enter an email address we can reply to';
  if (lead.message.length < 10) errors.message = 'Tell us a little about what you need';
  if (Object.keys(errors).length) return res.status(400).json({ error: 'Check the highlighted fields', errors });
  // Bots fill the hidden field or submit instantly. Answer normally and store nothing.
  if (b.website || Number(b.elapsed) < 2500) return res.json({ ok: true });
  const saved = await Lead.create(lead);
  notifyLead(saved).catch((e) => console.error('Inquiry saved, but the email alert failed:', e.message));
  res.json({ ok: true });
});
