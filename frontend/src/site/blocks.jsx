import { useContext } from 'react';
import { A, Details, Img, LeadForm, Page, useGlobals } from './parts.jsx';

export const Html = ({ html, className = 'prose' }) => (html ? <div className={className} dangerouslySetInnerHTML={{ __html: html }} /> : null);
const Head = ({ s, className = '' }) => <div className={`head ${className}`}><h2>{s.heading}</h2>{s.text && <p className="lead">{s.text}</p>}{s.buttonUrl && <A className="more" href={s.buttonUrl}>{s.buttonLabel || 'Read more'}</A>}</div>;
export const Section = ({ tone, className = '', children, ...p }) => <section className={`sec ${tone} ${className}`} {...p}><div className="wrap">{children}</div></section>;

export function Items({ items, className = 'rules' }) {
  return <div className={className}>{(items || []).map((i, n) => <div key={n}><h3>{i.title}</h3>{i.text && <p>{i.text}</p>}{i.linkUrl && <p><A href={i.linkUrl}>{i.linkLabel || 'Read more'}</A></p>}</div>)}</div>;
}
export const Faqs = ({ faqs }) => <div className="faqs">{faqs.map((f) => <details key={f.q}><summary><h3>{f.q}</h3></summary><p>{f.a}</p></details>)}</div>;
export const Steps = ({ steps }) => <ol className="steps">{steps.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>;

// Picture cards for services: photo, name and one line.
export const Cards = ({ items, small }) => <ul className={small ? 'cards small' : 'cards'}>{items.map((s) => (
  <li key={s.path}><a href={s.path}>{s.image?.url && <span className="ph"><Img img={s.image} sizes="(min-width:900px) 30vw, 100vw" /></span>}<b>{s.name}</b>{!small && s.summary && <span className="sum">{s.summary}</span>}</a></li>))}</ul>;

// The four main services, each as a photo card with its list of services.
export function Compass() {
  const { areas } = useGlobals();
  return (
    <div className="areas">
      {areas.map((a) => (
        <article key={a.area} className="area" style={{ '--hue': a.color }}>
          {a.image?.url && <a className="ph" href={a.path} tabIndex={-1} aria-hidden="true"><Img img={{ ...a.image, alt: '' }} sizes="(min-width:900px) 40vw, 100vw" /></a>}
          <div className="area-text">
            <h3><a href={a.path}>{a.name}</a></h3>
            <p>{a.summary}</p>
            <ul>{a.services.map((s) => <li key={s.path}><a href={s.path}>{s.name}</a></li>)}</ul>
          </div>
        </article>
      ))}
    </div>
  );
}

const hueOf = (areas, key) => areas.find((a) => a.area === key)?.color;
export function Cases({ cases }) {
  const { areas } = useGlobals();
  return <div className="cases">{cases.map((c) => (
    <article key={c.path} className="case" style={{ '--hue': hueOf(areas, c.area) }}>
      <div className="case-art">{c.cover?.url ? <Img img={c.cover} sizes="(min-width:900px) 50vw, 100vw" /> : <span className="ph-empty" />}</div>
      <div className="case-text"><h3><a href={c.path}>{c.title}</a></h3>{c.client && <p className="small">{c.client}</p>}<p>{c.summary}</p>
        {c.results?.length > 0 && <dl className="results">{c.results.map((r) => <div key={r.label}><dt>{r.label}</dt><dd>{r.value}</dd></div>)}</dl>}</div>
    </article>))}</div>;
}

const ContactBlock = ({ s, service }) => <div className="contact"><div><Head s={s} /><Details /></div><LeadForm service={service} /></div>;

const Story = ({ items }) => <div className="story">{items.map((c, i) => (
  <article key={i} className={c.image?.url ? 'chapter' : 'chapter plain'}>
    {c.image?.url && <div className="chapter-art"><Img img={c.image} sizes="(min-width:800px) 46vw, 100vw" /></div>}
    <div className="chapter-text"><h3>{c.title}</h3>{(c.text || '').split(/\n+/).filter(Boolean).map((t, n) => <p key={n}>{t}</p>)}{c.linkUrl && <A className="more" href={c.linkUrl}>{c.linkLabel || 'Read more'}</A>}</div>
  </article>))}</div>;

const Trades = ({ items }) => <div className="trade-cards">{items.map((i, n) => (
  <article key={n}>{i.image?.url ? <div className="ph"><Img img={i.image} sizes="(min-width:1000px) 25vw, (min-width:600px) 50vw, 100vw" /></div> : <div className="ph" />}<h3>{i.title}</h3>{i.text && <p>{i.text}</p>}</article>))}</div>;

const TYPES = { client: 'Clients', certification: 'Certifications', partner: 'Partners', achievement: 'Achievements' };
const LAYOUT = {
  trust: ['sky', (s, d) => <><div className="split"><Head s={s} /><Items items={s.items} className="facts" /></div>
    {Object.keys(TYPES).map((t) => { const l = (d.logos || []).filter((x) => x.type === t); return l.length > 0 && <div className="logos" key={t}><p>{TYPES[t]}</p><ul>{l.map((x) => { const i = x.image?.url ? <Img img={{ ...x.image, alt: x.image.alt || x.name }} sizes="160px" /> : x.name; return <li key={x._id}>{x.url ? <A href={x.url}>{i}</A> : i}</li>; })}</ul></div>; })}</>],
  services: ['storm', (s) => <><Head s={s} className="wide" /><Compass /></>],
  list: ['sky', (s) => <div className="split stick"><Head s={s} /><Items items={s.items} /></div>],
  cases: ['gale', (s, d) => d.cases?.length > 0 && <><Head s={s} className="wide" /><Cases cases={d.cases} /></>],
  steps: ['gold', (s) => <><Head s={s} className="wide" /><Steps steps={s.items} /></>],
  industries: ['storm', (s) => <><Head s={s} className="wide" />{s.items.some((i) => i.image?.url) ? <Trades items={s.items} /> : <Items items={s.items} className="trades" />}</>],
  testimonials: ['sky', (s, d) => d.testimonials?.length > 0 && <><Head s={s} className="wide" /><div className="quotes">{d.testimonials.map((t) => <figure key={t._id}><blockquote><p>{t.quote}</p></blockquote><figcaption><b>{t.name}</b>{t.role && <span>{t.role}</span>}{t.sourceUrl && <A href={t.sourceUrl}>See the original review</A>}</figcaption></figure>)}</div></>],
  faq: ['sky', (s) => <div className="split stick"><Head s={s} /><Faqs faqs={s.items.map((i) => ({ q: i.title, a: i.text }))} /></div>],
  contact: ['storm', (s, d, x) => <ContactBlock s={s} service={x.service} />],
  story: ['storm', (s) => <><Head s={s} className="wide" /><Story items={s.items} /></>],
  text: ['sky', (s) => <div className="split"><Head s={s} /><div><Img img={s.image} sizes="(min-width:900px) 60vw, 100vw" className="sec-img" /><Html html={s.body} /></div></div>],
};

/** Draws the sections of a page in the order set in the admin panel. */
export function Sections({ sections, service, after = 'sky' }) {
  const { data } = useContext(Page);
  let prev = after; // the band above the first section: grey under an inner page top, white under the home hero
  return sections.filter((s) => !s.hidden).map((s, i) => {
    const [tone0, draw] = LAYOUT[s.layout] || LAYOUT.text;
    const inner = draw({ ...s, items: s.items || [] }, data, { service });
    if (!inner) return null;
    // Light bands alternate white and grey, so two sections in a row never share a background.
    const band = (t) => (t === 'sky' || t === 'gale' ? 'grey' : t === 'gold' ? 'navy' : 'white');
    const tone = band(tone0) === band(prev) ? (band(tone0) === 'grey' ? 'white' : band(tone0) === 'white' ? 'sky' : tone0) : tone0;
    prev = tone;
    return <Section key={i} tone={tone} className={`l-${s.layout}`} id={s.layout === 'contact' ? 'contact' : undefined}>{inner}</Section>;
  });
}
