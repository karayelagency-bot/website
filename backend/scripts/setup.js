// Creates the .env file with a random secret and a random admin password.
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(root, '.env');
if (fs.existsSync(file)) console.log('.env already exists, keeping it.');
else {
  fs.writeFileSync(file, fs.readFileSync(path.join(root, '.env.example'), 'utf8')
    .replace(/^JWT_SECRET=.*$/m, `JWT_SECRET=${crypto.randomBytes(48).toString('hex')}`)
    .replace(/^ADMIN_PASSWORD=.*$/m, `ADMIN_PASSWORD=${crypto.randomBytes(9).toString('base64url')}`), { mode: 0o600 });
  console.log('Created .env');
}
