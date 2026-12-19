# Build prompt: Karayel AI website

Use this to brief a developer or an AI tool on changes, so they keep the same rules.

---

You are working on the Karayel AI website, a MERN project: MongoDB (local), Express 5, React 19 and Node.js. It is two folders: `frontend` (React + Vite, builds to dist/) and `backend` (Express + Mongoose, serves the built files). Each has its own package.json and README. Express renders every public page on the server and React hydrates it. Do not turn it into a client-only app, because search engines must receive complete HTML.

**Business.** Karayel AI has four service categories: Amazon, Shopify, custom software and digital marketing. Goals: rank in search and turn visitors into inquiries. Office: 3rd Floor, 346 Block J, DHA EME Sector, Lahore.

**Pages.** Home, Services, 4 category pages, 16 service pages, Industries, Case Studies, About Us, Blog with categories, Contact Us, Privacy Policy, Terms of Use. Service URLs are `/services/<name>/`. Every address is lowercase and ends with a slash.

**Homepage order.** Hero, trust, services, why choose us, case studies, process, industries, testimonials, FAQs, contact form.

**SEO rules**
- Exactly one H1 per page. H2 for sections, H3 inside them, with no skipped levels. Logos, menus and the footer never use heading tags.
- Unique meta title (30 to 60 characters) and description (110 to 160 characters), all editable in the admin panel.
- Self-referencing canonical, breadcrumbs, structured data, sitemap and robots.txt.
- Every image has alt text, width and height. Uploads are converted to WebP.
- Changing a URL creates a 301 redirect.
- `npm run seo:check` must report no problems before any release.

**Design.** Light theme: white `#ffffff` and cool grey `#f3f5f8` bands that alternate, navy ink `#14223f`, and the logo's gold `#e7b548` only for buttons, numbers and thin rules. One navy band (the process steps) and a navy footer. Category colors: Amazon orange, Shopify green, software blue, marketing pink, used as small dots and edges, never as big fills. One typeface, Archivo, at normal width. Plain rounded photo frames, solid buttons, no glows, gradients, wind lines or other decoration that makes a site look machine-made. Photos must be bright, real and match the white background. Respect reduced-motion settings. Test at 390, 768 and 1440 pixels.

**Admin panel** at `/admin/`, opened from a button on the blog page. Email and password login. Staff can add, edit, schedule and delete articles, services, pages, case studies, testimonials and logos, upload images, edit SEO fields and manage inquiries.

**Pictures:** real photos only, never AI-generated images. Use the company's own photos, or free-license stock (Pexels) with the source recorded. Never copy photos from Pinterest or other websites.

**Never publish** invented statistics, reviews, client logos or results. Sections without real content stay hidden.
