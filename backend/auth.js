import jwt from 'jsonwebtoken';
import { User } from './models.js';
import { JWT_SECRET, HTTPS } from './config.js';

const NAME = 'karayel_admin';
const cookie = { httpOnly: true, sameSite: 'strict', secure: HTTPS, path: '/' };

export const signIn = (res, user) => res.cookie(NAME, jwt.sign({ id: user._id, v: user.tokenVersion }, JWT_SECRET, { expiresIn: '12h' }), { ...cookie, maxAge: 12 * 3600e3 });
export const signOut = (res) => res.clearCookie(NAME, cookie);

export async function currentUser(req) {
  const token = req.cookies?.[NAME];
  if (!token) return null;
  try {
    const { id, v } = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
    const u = await User.findById(id).lean();
    return u && u.tokenVersion === v ? u : null;
  } catch { return null; }
}

export const requireUser = async (req, res, next) => {
  req.user = await currentUser(req);
  if (!req.user) return res.status(401).json({ error: 'Please sign in again' });
  next();
};
export const requireAdmin = (req, res, next) => (req.user?.role === 'admin' ? next() : res.status(403).json({ error: 'Only an admin can do this' }));

// Browsers send Origin on every write. Refuse writes that come from another website.
export const sameOrigin = (req, res, next) => {
  const o = req.get('origin');
  if (['GET', 'HEAD'].includes(req.method) || !o) return next();
  let host; try { host = new URL(o).host; } catch { host = ''; }
  if (host === (req.get('x-forwarded-host') || req.get('host'))) return next();
  res.status(403).json({ error: 'Request blocked' });
};
