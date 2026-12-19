import { photo } from './photos.js';
const items = (rows) => rows.map((r) => { const [title, text, linkUrl, linkLabel] = r.split(' | '); return { title, text, linkUrl, linkLabel }; });
const faqItems = items;
const TRADE = { 'Jewelry': ['jewelry', 'Gold rings and bangles in a jewelry shop display'], 'Leather and apparel': ['leather-bags', 'Three leather bags standing against a light wall'], 'Beauty and personal care': ['skincare', 'White skincare bottles and jars beside folded towels'], 'Baby and kids': ['baby-clothes', 'A striped baby outfit with small shoes'], 'Pet products': ['pet-dog', 'A dog eating from a white bowl'], 'Water and home delivery': ['water-line', 'Bottled water moving along a production line'], 'Travel and tourism': ['travel', 'An airplane wing seen through the window above the clouds'], 'Retail and wholesale': ['card-payment', 'A customer paying by card at a shop counter'] };
const trades = (rows) => items(rows).map((i) => ({ ...i, image: TRADE[i.title] && photo(...TRADE[i.title]) }));


export const settings = {
  companyName: 'Karayel AI',
  footerText: 'Amazon, Shopify, custom software and digital marketing, handled by one on-site team.',
  phoneUS: '+1 951 594 9593', phonePK: '+92 308 4909854', whatsapp: '19515949593', email: 'karayel.agency@gmail.com',
  street: '3rd Floor, 346 Block J, DHA EME Sector', city: 'Lahore', region: 'Punjab', postalCode: '53710', country: 'Pakistan', countryCode: 'PK',
  hours: '9 AM to 5 PM, Pakistan time',
  mapUrl: 'https://share.google/Zivm5tOoGmCdzArUv',
  instagram: 'https://www.instagram.com/karayel.ai/',
  facebook: 'https://www.facebook.com/profile.php?id=61597058645213',
  linkedin: 'https://www.linkedin.com/company/karayel-ai/',
};

const process = [
  'Talk | A short call about your business, your numbers and what is not working. If we are not the right fit, we say so.',
  'Review | We look at the real thing: your account, store, website or current process.',
  'Plan and price | You get a written scope with what is included, who does it, the dates and the cost.',
  'Build and run | Work is delivered in stages, so you can check it while there is still time to change it.',
  'Report and improve | Regular reports show what changed and what it did. The next step comes from the data.',
];

export const pages = [
  {
    key: 'home', name: 'Home',
    h1: 'Amazon, Shopify, software and marketing from one team',
    metaTitle: 'Karayel AI | Amazon, Shopify, Software & Marketing',
    metaDescription: 'Karayel AI runs Amazon accounts, builds Shopify stores, develops custom software and manages SEO and ads. One on-site team. Get a quote today.',
    intro: 'Karayel AI manages Amazon accounts, builds Shopify stores, develops custom software and runs search and social campaigns. One team, one plan, and one person you can call.',
    sections: [
      { layout: 'trust', heading: 'Check us before you hire us', text: 'We would rather show you things you can verify than numbers you cannot.',
        items: items([
          'A real office | Visit us in DHA EME, Lahore, any working day. | https://share.google/Zivm5tOoGmCdzArUv | See it on Google Maps',
          'A US phone line | Call or WhatsApp the same number and speak to the team. | tel:+19515949593 | +1 951 594 9593',
          'Your accounts stay yours | We work through user access on accounts in your name. You can remove us at any time. ',
          'A written scope | You see what is included, the dates and the price before work starts. ',
        ]) },
      { layout: 'services', heading: 'Four services, one direction', text: 'Choose one, or let them work together. The people behind each sit in the same office, so your store, ads and software are planned as one job.' },
      { layout: 'list', heading: 'Why businesses choose Karayel AI', text: 'Karayel is the Turkish word for the north-west wind. We like the idea of steady force in one direction.', buttonLabel: 'More about the company', buttonUrl: '/about-us/',
        items: items([
          'The whole chain in one place | Product, store, ads and software affect each other. When one team sees all of it, problems are solved where they start.',
          'We make and ship, too | We work with our own factories for sourcing and run a US warehouse for client inventory. Few agencies can follow a product from sample to doorstep.',
          'We build what we use | Our company runs on software we wrote ourselves, and we sell our own point-of-sale product. We live with the results of our own decisions.',
          'Straight answers | If a service will not pay for itself, we say so before you spend, not after.',
        ]) },
      { layout: 'cases', heading: 'Work you can look into', text: 'Projects with a description of what was built and why.', buttonLabel: 'All case studies', buttonUrl: '/case-studies/' },
      { layout: 'steps', heading: 'How we work', text: 'The same five steps for a one-page store or a full ERP.', items: items(process) },
      { layout: 'industries', heading: 'Industries we serve', text: 'We know these trades from day-to-day work in them.', buttonLabel: 'See all industries', buttonUrl: '/industries/',
        items: trades(['Jewelry | Barcode stock, live metal prices and high-value product pages.', 'Leather and apparel | Size guides, wholesale orders and seasonal launches.', 'Beauty and personal care | Claims that stay within the rules, and repeat orders.', 'Baby and kids | Safety details and parents who read every line.', 'Pet products | Subscriptions, bundles and Amazon launches.', 'Water and home delivery | Ordering, routes and rider apps.', 'Travel and tourism | Inquiry campaigns and WhatsApp follow-up.', 'Retail and wholesale | Point of sale, branches and trade pricing.']) },
      { layout: 'testimonials', heading: 'What clients say' },
      { layout: 'faq', heading: 'Questions people ask first',
        items: faqItems([
          'What does Karayel AI do? | We offer four services: Amazon account work, Shopify stores, custom software and digital marketing. You can book one or combine them.',
          'Where is your team based? | Our delivery team works on-site in DHA EME, Lahore, Pakistan. Karayel AI is a US-based company with a US phone line, and we serve clients in several countries.',
          'How much do your services cost? | Price depends on scope, so we quote after a short call and a look at your account or requirements. The quote is written and itemized.',
          'How do we start? | Send the form on this page or message us on WhatsApp. We will ask a few questions and suggest a time to talk.',
          'Can you take over from another agency? | Yes. We review what exists, keep what works and make sure access to your accounts is moved safely to you first.',
          'Do you guarantee results? | No honest agency can guarantee sales or rankings. We commit to a scope, dates and clear reporting, and we tell you when something is not working.',
        ]) },
      { layout: 'contact', heading: 'Tell us what you are working on', text: 'A few lines is enough. Someone from the team will read it and reply with questions or a time to talk.' },
    ],
  },
  {
    key: 'services', name: 'Services', slug: 'services',
    h1: 'Amazon, Shopify, software and marketing services',
    metaTitle: 'Our Services: Amazon, Shopify, Software, Marketing',
    metaDescription: 'See every Karayel AI service: Amazon management and PPC, Shopify stores and SEO, web and mobile apps, CRM, automation, Google Ads and social media.',
    image: photo('report-review', 'Two people reviewing a marketing report and a laptop'),
    intro: 'Every service has its own page with what is included, how it runs and the questions clients usually ask.',
    sections: [
      { layout: 'services', heading: 'Browse by category' },
      { layout: 'contact', heading: 'Not sure which one you need?', text: 'Describe the problem and we will point you to the right service, or tell you if you do not need one.' },
    ],
  },
  {
    key: 'about', name: 'About Us', slug: 'about-us',
    h1: 'We started with automation. Our clients took us further.',
    metaTitle: 'About Us: The Story Behind Karayel AI',
    metaDescription: 'How Karayel AI grew from an automation agency into one team for Amazon, Shopify, software and marketing, and the jobs that changed us along the way.',
    intro: 'Karayel AI is a US-based company with an on-site team in Lahore. This is how one service became four, and what each step taught us.',
    image: photo('team-office', 'A team working together on computers in an open office'),
    sections: [
      { layout: 'story', heading: 'How we got here', text: 'Five chapters, told through the work.',
        items: [
          { title: 'First, we taught software to answer', image: photo('dev-team', 'Two developers writing code at their desks in a bright office'),
            text: 'Karayel AI began as an automation agency. We built AI agents that reply to a message at midnight, text back a missed call and pass a serious buyer to a real person.\n\nThe idea was simple. A business should not lose a customer because everyone was busy.', linkUrl: '/services/business-automation/', linkLabel: 'See business automation' },
          { title: 'Then we followed the customer back', image: photo('seller-packing', 'An online seller packing an order at his desk'),
            text: 'A quick reply only helps if people are writing to you. So the next questions were always the same: can you fix the store, the Amazon listing, the ads?\n\nWe brought in people who do each of those jobs, and sat them in one office. Today the person running your ads can walk over to the person building your store.', linkUrl: '/services/', linkLabel: 'See all four services' },
          { title: 'A jewelry counter became a product', image: photo('jewelry', 'Gold rings and bangles in a jewelry shop display'),
            text: 'A jewelry business needed barcode stock and billing at the counter. We built it, and learned what a shop really asks of its software: it must be quick to learn, and it cannot stop when the internet does.\n\nThat work grew into GALLARO POS, a point of sale we now sell under its own name.', linkUrl: '/case-studies/gallaro-pos/', linkLabel: 'Read the GALLARO story' },
          { title: 'We became our own client', image: photo('team-table', 'Three people working on laptops at one table'),
            text: 'Our own leads, projects, attendance and salaries were spread across different places. We had been solving that problem for other people, so we solved it for ourselves.\n\nOur team works inside that CRM every day. When we tell you a feature is worth building, it is because we use it.', linkUrl: '/case-studies/karayel-crm/', linkLabel: 'See how we built it' },
          { title: 'Now we can carry a product all the way', image: photo('warehouse-aisle', 'Two workers walking down a stocked warehouse aisle'),
            text: 'Alongside the office in Lahore, we work with our own factories for sourcing and run a US warehouse for client stock.\n\nThat means one company can help you choose a product, have it made, store it, list it, advertise it and build the software that keeps count.', linkUrl: '/services/amazon-product-hunting/', linkLabel: 'See product hunting' },
        ] },
      { layout: 'text', heading: 'Led by someone who has stood behind the counter', body: '<p>Karayel AI is led by its founder and CEO, <strong>Asad Waseem</strong>. Alongside the agency he has run retail shops of his own, so staff shifts, daily sales and stock that does not match are not theory to him.</p><p>It shapes how we work. Before we suggest a tool or a campaign, we ask what any shop owner would ask: what does it cost, how soon will it help, and who is going to use it on a busy day?</p>' },
      { layout: 'list', heading: 'What Karayel means', text: 'Karayel is the Turkish word for the north-west wind. The horse in our logo carries the same idea: strength that is going somewhere. In daily work, it comes down to three habits.',
        items: items(['You own everything | Accounts, code, designs and data are yours from the first day to the last.', 'No invented numbers | We do not publish results we cannot prove, and we will not put them in your report.', 'Bad news early | If something slips or fails, you hear it from us first, with a plan.']) },
      { layout: 'industries', heading: 'Who you will work with', text: 'Five teams in one office. You get one main contact, and the right specialist when you need one.',
        items: items(['E-commerce | Amazon and Shopify managers, each responsible for a named group of clients.', 'Software | Web, mobile and CRM developers, with automation and AI agents.', 'Marketing | SEO, Google Ads and social campaigns, reported in leads and sales.', 'Creative | Graphic design and video editing for stores, listings and ads, done in-house.', 'Operations | Project coordination, accounts and quality checks.']) },
      { layout: 'contact', heading: 'Your chapter could start here', text: 'Tell us what you are building, or come and meet the team in DHA EME. Let us know before you visit, so the right person is free.' },
    ],
  },
  {
    key: 'industries', name: 'Industries', slug: 'industries',
    h1: 'Industries we work with',
    metaTitle: 'Industries We Serve: Retail, Apparel & More | Karayel AI',
    metaDescription: 'E-commerce, software and marketing for jewelry, apparel, beauty, baby, pet, delivery, travel and retail businesses. See how we help in your industry.',
    image: photo('card-payment', 'A customer paying by card at a shop counter'),
    intro: 'A jewelry shop and a water delivery company need very different things. Here is what usually matters in the industries we work with.',
    sections: [
      { layout: 'industries', heading: 'What matters in each industry',
        items: trades([
          'Jewelry | High-value items need careful photos, certificates and secure payment. Shops also need barcode stock control and prices that follow the metal market.',
          'Leather and apparel | Size is the main reason for returns, so fit guides and honest photos matter. Wholesale buyers need trade prices, minimum quantities and quick quotes.',
          'Beauty and personal care | Product claims are restricted on Amazon, Google and Meta. We write copy that sells without risking your account, then build repeat orders.',
          'Baby and kids | Parents check materials, age limits and safety before price. Listings and product pages should answer those points first.',
          'Pet products | Competition on Amazon is strong, so product choice and reviews decide a lot. Refills and bundles keep customers coming back.',
          'Water and home delivery | Regular orders, empty bottle returns, routes and cash collection need a proper system with customer, rider and admin apps.',
          'Travel and tourism | Prices change daily and buyers ask questions before booking. Message campaigns with fast replies work better than a static page.',
          'Retail and wholesale | Counter sales, branches, customer credit and stock need to match at the end of each day, with or without internet.',
        ]) },
      { layout: 'faq', heading: 'Questions about your industry',
        items: faqItems(['What if my industry is not listed? | Contact us anyway. Most of our methods carry over, and we will tell you if we lack the experience your project needs.', 'Do you work with my competitors? | Ask us. If there is a conflict, we will tell you before you share any details.']) },
      { layout: 'contact', heading: 'Tell us about your business', text: 'Mention your industry and what you sell. That helps the right person reply.' },
    ],
  },
  {
    key: 'cases', name: 'Case Studies', slug: 'case-studies',
    h1: 'Case studies and portfolio',
    metaTitle: 'Case Studies and Portfolio | Karayel AI',
    metaDescription: 'Projects by Karayel AI, with the problem, the work and what was delivered. Software, stores and campaigns explained without inflated numbers.',
    image: photo('dev-team', 'Two developers writing code at their desks in a bright office'),
    intro: 'What was needed, what we built and how it works. We add results only when the client has agreed and the numbers can be checked.',
    sections: [{ layout: 'contact', heading: 'Want something similar?', text: 'Tell us which project is closest to yours and what would be different.' }],
  },
  {
    key: 'blog', name: 'Blog', slug: 'blog',
    h1: 'Karayel AI blog: practical guides for online businesses',
    metaTitle: 'Blog: Amazon, Shopify, Software & SEO | Karayel AI',
    metaDescription: 'Practical guides on Amazon, Shopify, custom software and digital marketing, written by the people who do the work at Karayel AI.',
    image: photo('marketing-team', 'A marketing team going through campaign charts together'),
    intro: 'Guides on Amazon, Shopify, software and marketing, written by the people who do the work.',
    sections: [],
  },
  {
    key: 'contact', name: 'Contact Us', slug: 'contact-us',
    h1: 'Contact Karayel AI',
    metaTitle: 'Contact Us: Get a Quote or Book a Call | Karayel AI',
    metaDescription: 'Get a quote or book a consultation with Karayel AI. Call, WhatsApp, email or visit our office in DHA EME, Lahore. We reply with questions, not a script.',
    image: photo('team-table', 'Three people working on laptops at one table'),
    intro: 'Ask for a quote, book a consultation or drop by the office.',
    sections: [],
  },
  {
    key: 'privacy', name: 'Privacy Policy', slug: 'privacy-policy',
    h1: 'Privacy policy', metaTitle: 'Privacy Policy | Karayel AI',
    metaDescription: 'How Karayel AI collects, uses and protects the information you send through this website, and how to ask for a copy or have it deleted.',
    intro: 'What this website collects, why, and how to have it removed.',
    sections: [
      { layout: 'text', heading: 'What we collect', body: '<p>When you send the inquiry form we store your name, email, phone number, company, message and the service you chose. We also store the page you sent it from, the first page you visited, the website that referred you and any campaign tags in the link, so we know which pages are useful.</p><p>If analytics is switched on, Google Analytics collects anonymous information about visits.</p>' },
      { layout: 'text', heading: 'How we use it', body: '<p>We use your details to reply to you, prepare a quote and manage the work if you become a client. We do not sell your information.</p>' },
      { layout: 'text', heading: 'How long we keep it', body: '<p>We keep inquiries for as long as they are needed for our conversation and business records. You can ask us to delete yours sooner.</p>' },
      { layout: 'text', heading: 'Your choices', body: '<p>Write to <a href="mailto:karayel.agency@gmail.com">karayel.agency@gmail.com</a> to ask for a copy of your information, correct it or have it deleted.</p>' },
    ],
  },
  {
    key: 'terms', name: 'Terms of Use', slug: 'terms-of-use',
    h1: 'Terms of use', metaTitle: 'Terms of Use | Karayel AI',
    metaDescription: 'The terms that apply when you use the Karayel AI website. Client work is covered by the separate written agreement we sign with you.',
    intro: 'These terms cover the use of this website. Client work is covered by its own written agreement.',
    sections: [
      { layout: 'text', heading: 'Information on this site', body: '<p>Pages and articles are general information. They are not legal, tax or financial advice, and they are not a promise of results. Platform rules change, so check the current rules before acting.</p>' },
      { layout: 'text', heading: 'Quotes and agreements', body: '<p>Sending a form does not create a contract. Work starts after both sides have agreed a written scope.</p>' },
      { layout: 'text', heading: 'Content and trademarks', body: '<p>The text, design and logo on this site belong to Karayel AI. Amazon, Shopify, Google, Meta and other names belong to their owners and are used only to describe our services.</p>' },
    ],
  },
].map((p) => ({ status: 'published', lang: 'en', ...p }));

export const cases = [
  {
    title: 'Karayel CRM: running a whole agency from one system', slug: 'karayel-crm', client: 'Karayel AI (our own company)', area: 'software', order: 1, cover: photo('team-table', 'Three people working on laptops at one table'),
    metaTitle: 'Karayel CRM Case Study: Agency System | Karayel AI',
    metaDescription: 'How we built our own CRM to manage leads, projects, attendance, payroll and accounts in one place, and what we learned from using it every day.',
    summary: 'We replaced separate tools for leads, projects, attendance and payroll with one system our whole team uses.',
    body: `<h2>The problem</h2><p>Leads, client projects, staff updates and salaries were tracked in different places. Finding out where a project stood meant asking three people.</p><h2>What we built</h2><p>One web system on MongoDB, Express, React and Node.js, with access set by role so that each person sees only their part.</p><ul><li><strong>Leads and clients:</strong> every inquiry has an owner, a source and a next step.</li><li><strong>Projects:</strong> milestones, tasks and files sit on one page per client.</li><li><strong>Attendance:</strong> staff check in by phone, and the system confirms they are near the office.</li><li><strong>Payroll and accounts:</strong> salaries, invoices and expenses feed one ledger.</li><li><strong>Client portal:</strong> clients can follow progress without calling.</li></ul><h2>What we learned</h2><p>The first version of any system should be small. The features people open every morning matter more than the ones that look good in a demo. We now plan client systems the same way.</p>`,
  },
  {
    title: 'GALLARO POS: a shop system that works without internet', slug: 'gallaro-pos', client: 'GALLARO (our own product)', area: 'software', order: 2, cover: photo('card-payment', 'A customer paying by card at a shop counter'),
    metaTitle: 'GALLARO POS Case Study: Offline POS | Karayel AI',
    metaDescription: 'GALLARO is our own Windows point of sale for shops. It runs locally without internet, tracks customer credit and needs no monthly fee.',
    summary: 'A Windows point of sale we designed, built and sell ourselves, for shops that cannot stop when the connection does.',
    body: `<h2>The problem</h2><p>Many shops lose their connection several times a week. A cloud-only till stops with it. Monthly software fees are also hard to justify for a small counter.</p><h2>What we built</h2><p>A Windows application that keeps its data on the shop's own computer, so sales continue with no internet.</p><ul><li><strong>Counter sales and stock:</strong> billing and inventory in one place.</li><li><strong>Customer credit:</strong> credit accounts for regular customers, recorded against each sale.</li><li><strong>One-time licence:</strong> the shop pays once, and there is no monthly fee.</li></ul><h2>Why it matters for client work</h2><p>Supporting a product that shops depend on every day taught us to design for power cuts, busy counters and staff who have five minutes to learn a screen.</p>`,
  },
].map((c) => ({ status: 'published', ...c }));
