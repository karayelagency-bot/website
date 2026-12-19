# Karayel AI website: frontend

The public website and the admin panel, written in React and built with Vite.
This folder only produces files. The **backend** folder serves them and renders every page on the server, so Google receives full HTML.

## Build

Needs Node.js 22 or newer.

```
npm install
npm run build
```

This creates `dist/`:

| Folder | What it is |
|---|---|
| `dist/client` | Browser files: JavaScript, CSS, fonts, photos, logo |
| `dist/server` | The page renderer the backend calls for every request |

Run `npm run build` again after any change in this folder, then restart the backend.
To see changes instantly while you edit, start the backend with `npm run dev` (it uses this folder's Vite).

## Folders

```
index.html            page shell for the public site
admin.html            page shell for the admin panel
vite.config.js
public/
  brand/              logo, icons, image for shared links
  photos/             real photos used by the starting content (see CREDITS.txt)
src/
  entry-client.jsx    starts the site in the browser, scroll animations
  entry-server.jsx    used by the backend to render pages
  site/
    App.jsx           page layouts: home, service, blog, article, case study, contact
    blocks.jsx        homepage and page sections (services, industries, story, FAQ...)
    parts.jsx         header, menu, footer, contact details, inquiry form
    track.js          Google Analytics events and campaign tracking for inquiries
    site.css          all public styles
  admin/
    main.jsx          admin screens: login, overview, lists, editor, inquiries, images, settings
    schemas.js        the fields of every admin form. Add a field here and it appears in the editor
    fields.jsx        form controls, text editor, image picker
    seo.jsx           SEO checks and Google preview in the editor
    admin.css
```

## Design rules

- Colors: navy `#0b1733` / `#13264d`, pale blue `#e6edf8`, gold from the logo. Service colors: Amazon orange, Shopify green, software blue, marketing pink.
- One typeface, Archivo (installed locally, no Google Fonts call).
- Every page has exactly one H1. Sections use H2, items inside them H3. Never use a heading tag only to make text bigger.
- Every image needs alt text, width and height.
- Motion respects the visitor's "reduce motion" setting.
- Check layouts at 390, 768 and 1440 pixels wide.

## Photos

The photos in `public/photos` are real photos from Pexels, free to use under the Pexels License. Each one's source is listed in `backend/seed/photo-sizes.json`.
Photos of your own office, team and client work will build more trust. Upload them in the admin panel: they replace these without touching code.
