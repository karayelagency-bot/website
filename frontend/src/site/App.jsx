import { A, Crumbs, Details, Footer, Header, Img, LeadForm, Page, QuickBar, day, wa } from './parts.jsx';
import { Cards, Cases, Faqs, Html, Items, Section, Sections, Steps } from './blocks.jsx';

const Cta = ({ g }) => <p className="cta"><a className="btn" href={g.links.contact?.path}>Get a quote</a><a className="btn2" href={`${g.links.contact?.path}?for=consultation`}>Book a consultation</a></p>;

// The four service photos come from the main service pages, so changing a picture in the admin panel changes it here too.
// A picture set on the Home page itself replaces the photo grid.
function HomeHero({ doc, g }) {
  const tiles = g.areas.filter((a) => a.image?.url).slice(0, 4), s = g.settings;
  return (
    <section className="hero">
      <div className="wrap hero-in">
        <div className="hero-text">
          <h1>{doc.h1}</h1><p className="lead">{doc.intro}</p><Cta g={g} />
          <p className="hero-reach">Talk to a person today: <a href={`tel:${s.phoneUS.replace(/[^\d+]/g, '')}`}>{s.phoneUS}</a> or <A href={wa(s)}>WhatsApp</A></p>
        </div>
        {doc.image?.url ? <div className="hero-photo"><Img img={doc.image} eager sizes="(min-width:800px) 55vw, 100vw" /></div>
          : tiles.length === 4 && <nav className="mosaic" aria-label="Main services"><ul>{tiles.map((a, i) => (
            <li key={a.area} style={{ '--hue': a.color, '--i': i }}><a href={a.path}>
              <span className="ph"><Img img={a.image} eager={i < 2} sizes="(min-width:800px) 26vw, 50vw" /></span>
              <span className="cap">{a.name}</span></a></li>))}</ul></nav>}
      </div>
    </section>
  );
}

// Top of inner pages: words on the left, the page picture on the right in a plain frame.
const Top = ({ h1, intro, color, children, image }) => (
  <section className={image?.url ? 'top has-art' : 'top'} style={color ? { '--hue': color } : undefined}>
    <div className="wrap top-in">
      <div className="top-text"><Crumbs /><h1>{h1}</h1>{intro && <p className="lead">{intro}</p>}{children}</div>
      {image?.url && <div className="top-art"><Img img={image} eager sizes="(min-width:800px) 45vw, 100vw" /></div>}
    </div>
  </section>
);

const PostCard = ({ p, big }) => {
  const H = big ? 'h2' : 'h3';
  return (
    <article className={big ? 'post featured' : 'post'} style={{ '--hue': p.category?.color }}>
      <div className="post-art">{p.cover?.url ? <Img img={p.cover} sizes={big ? '(min-width:900px) 60vw, 100vw' : '(min-width:900px) 33vw, 100vw'} eager={big} /> : <span className="ph-empty" />}</div>
      <div><H><a href={p.path}>{p.title}</a></H><p>{p.excerpt}</p><p className="small">{p.category && <a href={p.category.path}>{p.category.name}</a>}<time dateTime={p.publishedAt}>{day(p.publishedAt)}</time><span>{p.minutes} min read</span></p></div>
    </article>
  );
};

function ServiceView({ page: { doc, data, globals: g, path } }) {
  const hub = doc.kind === 'category', area = data.area, sib = (area?.services || []).filter((s) => s.path !== path);
  // Bands alternate white and grey below the grey page top; the steps keep the navy band.
  const parts = [
    hub && sib.length > 0 && [null, <><div className="head wide"><h2>{doc.includesHeading || 'Services'}</h2></div><Cards items={sib} /></>],
    !hub && doc.includes?.length > 0 && [null, <><div className="head wide"><h2>{doc.includesHeading || 'What is included'}</h2></div><Items className="grid" items={doc.includes} /></>],
    doc.body && [null, <Html html={doc.body} className="prose cols" />],
    doc.steps?.length > 0 && ['gold', <><div className="head wide"><h2>{doc.stepsHeading || 'How it works'}</h2></div><Steps steps={doc.steps} /></>],
    doc.faqs?.length > 0 && [null, <div className="split stick"><div className="head"><h2>Questions about {doc.name}</h2></div><Faqs faqs={doc.faqs} /></div>, 'l-faq'],
    !hub && sib.length > 0 && [null, <div className="split"><div className="head"><h2>Related services</h2><a className="more" href={area.path}>All {area.name}</a></div><Cards items={sib} small /></div>],
    data.posts.length > 0 && [null, <><div className="head wide"><h2>From the blog</h2></div><div className="posts two">{data.posts.map((p) => <PostCard key={p.path} p={p} />)}</div></>],
    [null, <div className="contact"><div><div className="head"><h2>Ask about {doc.name}</h2><p className="lead">Tell us where you are now and what you want to change. We will reply with questions, then a written scope.</p></div><Details /></div><LeadForm service={doc.name} /></div>, '', 'contact'],
  ].filter(Boolean);
  let grey = true;
  return <>
    <Top h1={doc.h1} intro={doc.intro} color={area?.color} image={doc.image}><Cta g={g} /></Top>
    {parts.map(([tone, body, cls = '', id], i) => {
      const t = tone || ((grey = !grey) ? 'sky' : 'white');
      if (tone) grey = true; // after the navy band, start again with white
      return <Section key={i} tone={t} className={cls} id={id}>{body}</Section>;
    })}
  </>;
}

function BlogView({ page: { doc, data, globals: g, pageNo } }) {
  const blog = g.links.blog?.path || '/blog/', lead = pageNo === 1 && !data.q && data.posts[0], rest = lead ? data.posts.slice(1) : data.posts;
  const url = (n) => `${data.base}${[data.q && `q=${encodeURIComponent(data.q)}`, n > 1 && `page=${n}`].filter(Boolean).map((x, i) => (i ? '&' : '?') + x).join('')}`;
  return <>
    <Top h1={doc.h1} intro={doc.intro} color={doc.color} image={doc.image}>
      <a className="admin-link" href="/admin/" target="_blank" rel="nofollow noopener">Admin login</a>
    </Top>
    <Section tone="sky" className="blog">
      <div className="blog-bar">
        <nav aria-label="Blog categories"><ul>
          <li><a href={blog} aria-current={!data.category && !data.q ? 'page' : undefined}>All articles</a></li>
          {g.blogCategories.map((c) => <li key={c.id} style={{ '--hue': c.color }}><a href={c.path} aria-current={data.category === c.path ? 'page' : undefined}>{c.name}</a></li>)}
        </ul></nav>
        <form action={blog} role="search"><label className="vh" htmlFor="q">Search articles</label><input id="q" name="q" type="search" defaultValue={data.q} placeholder="Search articles" /><button>Search</button></form>
      </div>
      {data.q && <h2 className="found">{data.total === 1 ? '1 article' : `${data.total} articles`} for "{data.q}"</h2>}
      {!data.total && <p className="empty">{data.q ? 'Try a shorter word, or pick a category above.' : 'The first articles for this category are being written.'} <a href={blog}>See all articles</a></p>}
      {lead && <PostCard p={lead} big />}
      {rest.length > 0 && <>{!data.q && <h2 className="found">{lead ? 'More articles' : 'Articles'}</h2>}<div className="posts">{rest.map((p) => <PostCard key={p.path} p={p} />)}</div></>}
      {data.pages > 1 && <nav className="pager" aria-label="Pages">{pageNo > 1 && <a href={url(pageNo - 1)} rel="prev">Newer</a>}<span>Page {pageNo} of {data.pages}</span>{pageNo < data.pages && <a href={url(pageNo + 1)} rel="next">Older</a>}</nav>}
    </Section>
  </>;
}

function PostView({ page: { doc, data, globals: g } }) {
  const hue = doc.category?.color;
  return <>
    <article>
      <Top h1={doc.title} intro={doc.excerpt} color={hue} image={doc.cover}>
        <p className="small byline"><span>{doc.author}</span><time dateTime={doc.publishedAt}>{day(doc.publishedAt)}</time><span>{data.card.minutes} min read</span></p>
      </Top>
      <div className="sec white"><div className="wrap article" style={{ '--hue': hue }}>
        <aside>{data.toc.length > 2 && <nav className="toc" aria-label="In this article"><p>In this article</p><ol>{data.toc.map((t) => <li key={t.id}><a href={`#${t.id}`}>{t.text}</a></li>)}</ol></nav>}</aside>
        <div>
          <Html html={doc.body} />
          {doc.faqs?.length > 0 && <div className="post-faq"><h2>Questions and answers</h2><Faqs faqs={doc.faqs} /></div>}
          {data.service && <aside className="post-cta"><p className="big">Need a hand with this?</p><p>{data.service.summary}</p><p><a className="btn" href={data.service.path}>See {data.service.name}</a></p></aside>}
        </div>
      </div></div>
    </article>
    {data.related.length > 0 && <Section tone="sky"><div className="head wide"><h2>Keep reading</h2><a className="more" href={g.links.blog?.path}>All articles</a></div><div className="posts">{data.related.map((p) => <PostCard key={p.path} p={p} />)}</div></Section>}
  </>;
}

function CaseView({ page: { doc, data, globals: g } }) {
  return <>
    <Top h1={doc.title} intro={doc.summary} color={data.area?.color} image={doc.cover}><p className="small byline">{doc.client && <span>{doc.client}</span>}{data.area && <a href={data.area.path}>{data.area.name}</a>}</p></Top>
    <div className="sec white"><div className="wrap article"><aside>
      {doc.results?.length > 0 && <dl className="results">{doc.results.map((r) => <div key={r.label}><dt>{r.label}</dt><dd>{r.value}</dd></div>)}</dl>}
      {doc.url && <A className="more" href={doc.url}>Visit the project</A>}</aside>
      <div><Html html={doc.body} /></div></div></div>
    {data.more.length > 0 && <Section tone="gale"><div className="head wide"><h2>More work</h2><a className="more" href={g.links.cases?.path}>All case studies</a></div><Cases cases={data.more} /></Section>}
    <Sections sections={[{ layout: 'contact', heading: 'Planning something similar?', text: 'Tell us what would be different in your case.' }]} />
  </>;
}

const VIEWS = {
  page: ({ page: { doc, globals: g } }) => <>{doc.key === 'home' ? <HomeHero doc={doc} g={g} /> : <Top h1={doc.h1} intro={doc.intro} image={doc.image} />}<Sections sections={doc.sections} after={doc.key === 'home' ? 'white' : 'sky'} /></>,
  service: ServiceView, blog: BlogView, post: PostView, case: CaseView,
  cases: ({ page: { doc, data } }) => <><Top h1={doc.h1} intro={doc.intro} image={doc.image} />{data.cases.length > 0 && <Section tone="white"><h2 className="vh">Projects</h2><Cases cases={data.cases} /></Section>}<Sections sections={doc.sections} after={data.cases.length ? 'white' : 'sky'} /></>,
  contact: ({ page: { doc, data } }) => <><Top h1={doc.h1} intro={doc.intro} image={doc.image} /><Section tone="white"><div className="contact"><div><div className="head"><h2>Reach us directly</h2></div><Details /></div><div><h2 className="vh">Send a message</h2><LeadForm intent={data.intent} /></div></div></Section><Sections sections={doc.sections} after="white" /></>,
  notFound: ({ page: { doc, globals: g } }) => <Top h1={doc.h1} intro="Try one of these instead."><ul className="inline lost"><li><a href="/">Home</a></li>{['services', 'blog', 'contact'].map((k) => g.links[k] && <li key={k}><a href={g.links[k].path}>{g.links[k].name}</a></li>)}</ul></Top>,
};

export default function App({ page }) {
  const View = VIEWS[page.view];
  return (
    <Page.Provider value={page}>
      <Header />
      {page.draft && <p className="draft">Draft preview. Only signed-in staff can see this page.</p>}
      <main id="main"><View page={page} /></main>
      <Footer /><QuickBar />
    </Page.Provider>
  );
}
