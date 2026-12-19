import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config({ path: path.join(path.dirname(fileURLToPath(import.meta.url)), '.env'), quiet: true });
export const ROOT = path.dirname(fileURLToPath(import.meta.url)); // the backend folder
// Where the frontend folder is. Change FRONTEND_DIR in .env if you keep it somewhere else.
export const FRONTEND = path.resolve(ROOT, process.env.FRONTEND_DIR || '../frontend');
export const DEV = process.argv.includes('--dev');
export const PORT = Number(process.env.PORT) || 3000;
export const MONGODB_URI = process.env.MONGODB_URI?.trim() || '';
export const SITE_URL = (process.env.SITE_URL || `http://localhost:${PORT}`).replace(/\/+$/, '');
export const JWT_SECRET = process.env.JWT_SECRET || '';
export const HTTPS = SITE_URL.startsWith('https://');
export const UPLOAD_DIR = path.resolve(ROOT, process.env.UPLOAD_DIR || 'uploads');
// Search engines are only let in on a real https domain, so a test copy never gets indexed.
export const INDEXABLE = HTTPS && process.env.ALLOW_INDEXING !== 'false';
