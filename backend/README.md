# Karayel AI website: backend

Express server connected to MongoDB Atlas. It renders every page, serves the admin panel and its API, stores inquiries and images, and produces the sitemap and robots.txt.

## First start

Needs Node.js 22 or newer and a MongoDB Atlas cluster with this machine's IP address allowed in Atlas Network Access.

1. Copy `.env.example` to `.env` and set `MONGODB_URI` to your Atlas `mongodb+srv://` connection string. Keep credentials out of source control and logs.
2. Build the frontend first (in the `frontend` folder: `npm install`, then `npm run build`).
3. In this folder:

```
npm install
npm run setup
npm start
```

4. Open http://localhost:3000. The admin panel is at http://localhost:3000/admin/ (also the "Admin login" button on the blog page).

`npm run setup` creates `.env` with a random secret and admin password if needed, fills the configured Atlas database with the starting content, and prints the login. Set `MONGODB_URI` before running setup.

## Commands

| Command | What it does |
|---|---|
| `npm start` | Runs the website |
| `npm run dev` | Runs it with live reload of the frontend code |
| `npm run update` | After updating the files: adds new starting content without touching your edits |
| `npm run seo:check` | Opens every page and checks H1/H2/H3, titles, descriptions, canonicals, structured data, alt text and links. Start the site first |
| `npm run password -- email "new password"` | Resets a forgotten password |
| `npm run seed -- --reset` | Puts the original pages, services and articles back. **Deletes your content edits.** Inquiries and logins stay |

## .env settings

| Setting | Meaning |
|---|---|
| `MONGODB_URI` | Required MongoDB Atlas SRV connection string (`mongodb+srv://...`). The backend always selects the `karayel_website` database. |
| `PORT` | Default 3000 |
| `SITE_URL` | Public address. Use `https://karayelai.com` live. Google is blocked until this starts with `https://` |
| `JWT_SECRET` | Random value made by setup. Keep it secret |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | First admin login, used once when the database is empty |
| `TRUST_PROXY` | Set to `1` behind Nginx or a hosting proxy |
| `FRONTEND_DIR` | Where the frontend folder is, default `../frontend` |
| `UPLOAD_DIR` | Where uploaded images go, default `uploads` |
| `SMTP_*`, `LEADS_TO` | Optional email alert for each inquiry |

## Folders

```
server.js        starts everything: security headers, API, pages, sitemap
config.js        reads .env
models.js        MongoDB collections: Service, Page, Post, BlogCategory, CaseStudy,
                 Testimonial, Logo, Lead, Redirect, Media, Setting, User
auth.js          login cookie, roles (admin, editor)
sanitize.js      cleans text from the editor; an H1 inside content becomes H2
mail.js          optional inquiry email
routes/
  public.js      login, logout, password change, inquiry form
  admin.js       create, edit, delete for every collection, image upload, CSV export
site/
  resolve.js     turns an address into a page, finds redirects, lists URLs for the sitemap
  seo.js         title, description, canonical, Open Graph, hreflang, structured data
  globals.js     menu, footer and company details
seed/            starting content: services, pages, articles, photos
scripts/         setup, seed, seo-check, password
uploads/         images uploaded in the admin panel
docs/BUILD-PROMPT.md   rules for anyone (person or AI) changing the site
```

## API

Public: `POST /api/leads`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/password`.

Admin (signed in): `GET /api/admin/summary`, `GET|POST /api/admin/:type`, `GET|PUT|DELETE /api/admin/:type/:id`, `POST /api/admin/upload`, `GET|PUT /api/admin/settings`, `GET /api/admin/leads.csv`.
`:type` is one of posts, categories, services, pages, cases, testimonials, logos, leads, redirects, media, users (users: admin only).

## SEO built in

One H1 per page, editable meta title and description, self-referencing canonical, breadcrumbs, structured data (organization with the Lahore address, services, articles, FAQs), sitemap with images, robots.txt, 301 redirects when a URL changes, lowercase addresses with a trailing slash, WebP images with sizes, and drafts that Google never sees.

## Going live (Hostinger VPS or any Node.js server)

1. Copy both folders to the server, keeping them side by side.
2. `frontend`: `npm install`, `npm run build`. `backend`: `npm install`, `npm run setup`.
3. In `backend/.env` set `SITE_URL=https://karayelai.com` and `TRUST_PROXY=1`.
4. Run with PM2: `pm2 start server.js --name karayel` from this folder, behind Nginx with SSL.
5. Submit `https://karayelai.com/sitemap.xml` in Google Search Console.
6. Back up the database (`mongodump --db karayel_website`) and the `uploads` folder.
