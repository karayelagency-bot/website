// Describes every form in the admin panel. Add a field here and it appears in the editor.
const status = { name: 'status', label: 'Status', type: 'select', options: [['draft', 'Draft'], ['published', 'Published']], side: true };
const order = { name: 'order', label: 'Position in lists', type: 'number', hint: 'Lower numbers come first', side: true };
const faqs = { name: 'faqs', label: 'Questions and answers', type: 'list', of: [{ name: 'q', label: 'Question' }, { name: 'a', label: 'Answer', type: 'textarea' }], add: 'Add a question', title: 'q' };
const item = [{ name: 'title', label: 'Title (H3)' }, { name: 'text', label: 'Text', type: 'textarea' }];
const itemLink = [...item, { name: 'linkUrl', label: 'Link (optional)' }, { name: 'linkLabel', label: 'Link text' }];
const areas = [['amazon', 'Amazon'], ['shopify', 'Shopify'], ['software', 'Custom software'], ['marketing', 'Digital marketing']];

export const LAYOUTS = [['text', 'Text'], ['story', 'Story with pictures'], ['list', 'List of points'], ['steps', 'Numbered steps'], ['faq', 'Questions and answers'], ['industries', 'Industries list'], ['trust', 'Trust facts and logos'], ['services', 'All services (automatic)'], ['cases', 'Case studies (automatic)'], ['testimonials', 'Testimonials (automatic)'], ['contact', 'Contact form']];

export const SCHEMAS = {
  posts: {
    title: 'Blog articles', one: 'article', group: 'Content', url: (d) => `/blog/${d.slug}/`, prefix: '/blog/', name: 'title', seo: true,
    cols: [['title', 'Title'], ['category.name', 'Category'], ['status', 'Status'], ['publishedAt', 'Date', 'date']], filter: 'status',
    fields: [
      { name: 'title', label: 'Title (this is the H1)', req: true, big: true },
      { name: 'slug', label: 'URL', type: 'slug', from: 'title', req: true },
      { name: 'excerpt', label: 'Short introduction', type: 'textarea', hint: 'Shown under the title and on the blog page' },
      { name: 'body', label: 'Article', type: 'rich' },
      faqs,
      status,
      { name: 'publishedAt', label: 'Publish date', type: 'datetime', hint: 'A future date schedules the article', side: true },
      { name: 'category', label: 'Category', type: 'ref', ref: 'categories', req: true, side: true },
      { name: 'cover', label: 'Cover image', type: 'image', hint: 'Best at 1600 x 900. Without one, a plain panel is shown.', side: true },
      { name: 'relatedService', label: 'Service to promote', type: 'ref', ref: 'services', value: 'slug', side: true },
      { name: 'author', label: 'Author', side: true },
    ],
    blank: () => ({ status: 'draft', author: 'Karayel AI team', publishedAt: new Date().toISOString(), faqs: [] }),
  },
  categories: {
    title: 'Blog categories', one: 'category', group: 'Content', url: (d) => `/blog/category/${d.slug}/`, prefix: '/blog/category/', name: 'name', seo: true,
    cols: [['name', 'Name'], ['slug', 'URL'], ['order', 'Position']],
    fields: [{ name: 'name', label: 'Name', req: true }, { name: 'slug', label: 'URL', type: 'slug', from: 'name', req: true }, { name: 'h1', label: 'H1 heading' }, { name: 'intro', label: 'Introduction', type: 'textarea' }, { name: 'color', label: 'Color', type: 'color', side: true }, order],
    blank: () => ({ color: '#e6b848', order: 9 }),
  },
  services: {
    title: 'Services', one: 'service', group: 'Content', url: (d) => `/services/${d.slug}/`, prefix: '/services/', name: 'name', h1: 'h1', seo: true,
    cols: [['name', 'Name'], ['area', 'Category', areas], ['kind', 'Type', [['category', 'Main page'], ['service', 'Service']]], ['status', 'Status']],
    fields: [
      { name: 'name', label: 'Name in menus', req: true },
      { name: 'h1', label: 'H1 heading', req: true, big: true },
      { name: 'slug', label: 'URL', type: 'slug', from: 'name', req: true },
      { name: 'intro', label: 'Introduction', type: 'textarea' },
      { name: 'summary', label: 'One-line summary', type: 'textarea', hint: 'Shown on the homepage and in related services' },
      { name: 'includesHeading', label: 'Heading above the list (H2)' },
      { name: 'includes', label: 'What is included', type: 'list', of: item, add: 'Add an item', title: 'title', hint: 'Main category pages list their services here automatically' },
      { name: 'body', label: 'More detail', type: 'rich' },
      { name: 'stepsHeading', label: 'Heading above the steps (H2)' },
      { name: 'steps', label: 'Steps', type: 'list', of: item, add: 'Add a step', title: 'title' },
      faqs,
      status,
      { name: 'area', label: 'Category', type: 'area', req: true, side: true, hint: 'Pick one, or type a new key for a new category' },
      { name: 'kind', label: 'Page type', type: 'select', options: [['service', 'Service'], ['category', 'Main category page']], side: true },
      { name: 'color', label: 'Category color', type: 'color', side: true, when: (d) => d.kind === 'category' },
      order,
      { name: 'image', label: 'Image (optional)', type: 'image', side: true },
    ],
    blank: () => ({ status: 'draft', kind: 'service', area: 'amazon', order: 99, includes: [], steps: [], faqs: [] }),
  },
  pages: {
    title: 'Pages', one: 'page', group: 'Content', url: (d) => (d.key === 'home' ? '/' : `/${d.slug}/`), prefix: '/', name: 'name', h1: 'h1', seo: true,
    cols: [['name', 'Name'], ['slug', 'URL'], ['status', 'Status'], ['updatedAt', 'Updated', 'date']],
    fields: [
      { name: 'name', label: 'Name in menus', req: true },
      { name: 'h1', label: 'H1 heading', req: true, big: true },
      { name: 'slug', label: 'URL', type: 'slug', from: 'name', hint: 'Use a slash for a country page, such as uk/amazon-services', when: (d) => d.key !== 'home', lock: (d) => ['blog', 'services', 'cases'].includes(d.key) },
      { name: 'intro', label: 'Introduction', type: 'textarea' },
      { name: 'sections', label: 'Sections', type: 'sections', when: (d) => d.key !== 'blog' },
      status,
      { name: 'lang', label: 'Language code', hint: 'en, en-GB, ar and so on', side: true },
      { name: 'image', label: 'Top picture', type: 'image', hint: 'On the homepage this is the large picture beside the heading', side: true },
    ],
    section: [
      { name: 'layout', label: 'Layout', type: 'select', options: LAYOUTS },
      { name: 'heading', label: 'Heading (H2)' },
      { name: 'text', label: 'Introduction', type: 'textarea' },
      { name: 'body', label: 'Text', type: 'rich', when: (s) => s.layout === 'text' },
      { name: 'image', label: 'Image', type: 'image', when: (s) => s.layout === 'text' },
      { name: 'items', label: 'Items', type: 'list', of: [...itemLink, { name: 'image', label: 'Picture (used by the story layout)', type: 'image' }], add: 'Add an item', title: 'title', when: (s) => ['story', 'list', 'steps', 'faq', 'industries', 'trust'].includes(s.layout) },
      { name: 'buttonUrl', label: 'Link address' }, { name: 'buttonLabel', label: 'Link text' },
      { name: 'hidden', label: 'Hide this section', type: 'bool' },
    ],
    blank: () => ({ status: 'draft', lang: 'en', sections: [{ layout: 'text', heading: '', items: [] }, { layout: 'contact', heading: 'Talk to us', items: [] }] }),
  },
  cases: {
    title: 'Case studies', one: 'case study', group: 'Content', url: (d) => `/case-studies/${d.slug}/`, prefix: '/case-studies/', name: 'title', seo: true,
    cols: [['title', 'Title'], ['client', 'Client'], ['status', 'Status']],
    fields: [
      { name: 'title', label: 'Title (this is the H1)', req: true, big: true }, { name: 'slug', label: 'URL', type: 'slug', from: 'title', req: true },
      { name: 'summary', label: 'Summary', type: 'textarea' },
      { name: 'results', label: 'Results', type: 'list', of: [{ name: 'value', label: 'Number, such as 38%' }, { name: 'label', label: 'What it measures, such as lower ad cost in 90 days' }], add: 'Add a result', title: 'label', hint: 'Only add numbers the client has approved and you can prove' },
      { name: 'body', label: 'Story', type: 'rich' },
      status, { name: 'client', label: 'Client', side: true }, { name: 'area', label: 'Service category', type: 'area', side: true },
      { name: 'cover', label: 'Image', type: 'image', side: true }, { name: 'url', label: 'Project link', side: true }, order,
    ],
    blank: () => ({ status: 'draft', area: 'amazon', order: 9, results: [] }),
  },
  testimonials: {
    title: 'Testimonials', one: 'testimonial', group: 'Trust', name: 'name', cols: [['name', 'Client'], ['role', 'Role'], ['status', 'Status']],
    empty: 'Add real client reviews only. The homepage section appears once one is published.',
    fields: [{ name: 'quote', label: 'What the client said', type: 'textarea', req: true }, { name: 'name', label: 'Client name', req: true }, { name: 'role', label: 'Role and company' }, { name: 'sourceUrl', label: 'Link to the original review' }, status, order],
    blank: () => ({ status: 'draft', order: 9 }),
  },
  logos: {
    title: 'Logos and badges', one: 'logo', group: 'Trust', name: 'name', cols: [['name', 'Name'], ['type', 'Type'], ['status', 'Status']],
    empty: 'Add client logos, certifications and partner badges you have permission to show. They appear in the trust section.',
    fields: [{ name: 'name', label: 'Name', req: true }, { name: 'image', label: 'Logo', type: 'image' }, { name: 'url', label: 'Link (optional)' }, { name: 'type', label: 'Type', type: 'select', options: [['client', 'Client'], ['certification', 'Certification'], ['partner', 'Partner'], ['achievement', 'Achievement']], side: true }, status, order],
    blank: () => ({ status: 'draft', type: 'client', order: 9 }),
  },
  redirects: {
    title: 'Redirects', one: 'redirect', group: 'Site', name: 'from', cols: [['from', 'Old address'], ['to', 'New address']],
    empty: 'When you change a URL, a redirect is added here for you.',
    fields: [{ name: 'from', label: 'Old address', hint: 'Such as /old-page/', req: true }, { name: 'to', label: 'New address', hint: 'Such as /services/seo-services/', req: true }], blank: () => ({}),
  },
  users: {
    title: 'Staff logins', one: 'login', group: 'Site', name: 'email', admin: true, cols: [['email', 'Email'], ['name', 'Name'], ['role', 'Access']],
    fields: [{ name: 'email', label: 'Email', req: true }, { name: 'name', label: 'Name' }, { name: 'password', label: 'Password', type: 'password', hint: 'At least 10 characters. Leave empty to keep the current one.' }, { name: 'role', label: 'Access', type: 'select', options: [['editor', 'Editor: content and inquiries'], ['admin', 'Admin: everything']] }],
    blank: () => ({ role: 'editor' }),
  },
};

export const SETTINGS = [
  ['Company', [['companyName', 'Company name'], ['footerText', 'Footer text', 'textarea'], ['ogImage', 'Default image for shared links', 'image']]],
  ['Contact', [['phoneUS', 'US phone'], ['phonePK', 'Lahore phone'], ['whatsapp', 'WhatsApp number, digits only with country code'], ['email', 'Email'], ['hours', 'Office hours']]],
  ['Office', [['street', 'Street'], ['city', 'City'], ['region', 'Province or state'], ['postalCode', 'Postal code'], ['country', 'Country'], ['countryCode', 'Country code, such as PK'], ['mapUrl', 'Google Maps link']]],
  ['Social media', [['instagram', 'Instagram'], ['facebook', 'Facebook'], ['linkedin', 'LinkedIn'], ['otherSocial', 'Another profile']]],
  ['Google', [['ga4', 'Google Analytics 4 ID, such as G-XXXXXXXXXX'], ['gscVerification', 'Search Console verification code (the content value only)']]],
];
