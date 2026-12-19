import { createContext, useContext, useEffect, useId, useRef, useState } from 'react';
import { track, visitSource } from './track.js';

export const Page = createContext(null);
export const useGlobals = () => useContext(Page).globals;
const ext = (u = '') => (/^https?:/.test(u) ? { target: '_blank', rel: 'noopener' } : {});
export const A = ({ href, children, ...p }) => <a href={href} {...ext(href)} {...p}>{children}</a>;
export const wa = (s, text) => `https://wa.me/${s.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
const tel = (n) => `tel:${n.replace(/[^\d+]/g, '')}`;
export const day = (d) => new Date(d).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export function Img({ img, sizes = '100vw', eager, className }) {
  if (!img?.url) return null;
  return <img className={className} src={img.url} srcSet={img.small && img.width > 800 ? `${img.small} 800w, ${img.url} ${img.width}w` : undefined} sizes={sizes}
    alt={img.alt || ''} width={img.width} height={img.height} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" />;
}
export const Logo = ({ name }) => (
  <a className="logo" href="/" aria-label={`${name} home`}>
    <img src="/brand/logo-96.webp" srcSet="/brand/logo-192.webp 2x" width="46" height="48" alt="" />
    <span aria-hidden="true">Karayel<b>.ai</b></span>
  </a>
);

const Caret = () => <svg width="10" height="6" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>;

export function Header() {
  const { globals: g, path } = useContext(Page);
  const [menu, setMenu] = useState(false), [mega, setMega] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const key = (e) => { if (e.key === 'Escape') { setMega(false); setMenu(false); } };
    const out = (e) => { if (!ref.current?.contains(e.target)) setMega(false); };
    document.addEventListener('keydown', key); document.addEventListener('pointerdown', out);
    return () => { document.removeEventListener('keydown', key); document.removeEventListener('pointerdown', out); };
  }, []);
  useEffect(() => { document.documentElement.classList.toggle('menu-open', menu); }, [menu]);
  const L = (k) => g.links[k] && <li><a href={g.links[k].path} aria-current={path === g.links[k].path ? 'page' : undefined}>{g.links[k].name}</a></li>;
  return (
    <header className="header" ref={ref}>
      <a className="skip" href="#main">Skip to content</a>
      <div className="wrap header-in">
        <Logo name={g.settings.companyName} />
        <button className="burger" aria-expanded={menu} aria-controls="nav" onClick={() => setMenu(!menu)}>{menu ? 'Close' : 'Menu'}</button>
        <nav id="nav" className={menu ? 'nav open' : 'nav'} aria-label="Main">
          <ul className="nav-list">
            <li className="has-mega" onPointerEnter={(e) => e.pointerType === 'mouse' && innerWidth > 1080 && setMega(true)} onPointerLeave={(e) => e.pointerType === 'mouse' && innerWidth > 1080 && setMega(false)}>
              <button aria-expanded={mega} aria-controls="mega" onClick={(e) => setMega(e.detail && innerWidth > 1080 && matchMedia('(hover:hover)').matches ? true : !mega)}>Services <Caret /></button>
              <div id="mega" className={mega ? 'mega open' : 'mega'}>
                <div className="mega-in">
                  {g.areas.map((a) => (
                    <div key={a.area} style={{ '--hue': a.color }}>
                      <a className="mega-head" href={a.path}>{a.name}</a>
                      <ul>{a.services.map((s) => <li key={s.path}><a href={s.path} aria-current={path === s.path ? 'page' : undefined}>{s.name}</a></li>)}</ul>
                    </div>
                  ))}
                </div>
              </div>
            </li>
            {L('industries')}{L('cases')}{L('about')}{L('blog')}{L('contact')}
          </ul>
          <a className="btn" href={g.links.contact?.path}>Get a quote</a>
        </nav>
      </div>
    </header>
  );
}

export function Crumbs() {
  const { crumbs } = useContext(Page);
  if (!crumbs.length) return null;
  return <nav className="crumbs" aria-label="Breadcrumb"><ol>{crumbs.map((c, i) => <li key={c.path}>{i < crumbs.length - 1 ? <a href={c.path}>{c.name}</a> : <span aria-current="page">{c.name}</span>}</li>)}</ol></nav>;
}

export function Details() {
  const { settings: s } = useGlobals();
  return (
    <address className="details">
      <p><b>Call or WhatsApp (US)</b><a href={tel(s.phoneUS)}>{s.phoneUS}</a> or <A href={wa(s)}>open WhatsApp</A></p>
      {s.phonePK && <p><b>Call the Lahore office</b><a href={tel(s.phonePK)}>{s.phonePK}</a></p>}
      <p><b>Email</b><a href={`mailto:${s.email}`}>{s.email}</a></p>
      <p><b>Visit</b>{s.street}, {s.city} {s.postalCode}, {s.country}. <A href={s.mapUrl}>Open in Google Maps</A></p>
      {s.hours && <p><b>Office hours</b>{s.hours}</p>}
    </address>
  );
}

export function Footer() {
  const g = useGlobals(), s = g.settings;
  const social = [['Instagram', s.instagram], ['Facebook', s.facebook], ['LinkedIn', s.linkedin], ['More', s.otherSocial]].filter(([, u]) => u);
  const L = (k) => g.links[k] && <li key={k}><a href={g.links[k].path}>{g.links[k].name}</a></li>;
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="foot-top">
          <div className="foot-brand">
            <Logo name={s.companyName} />
            <p>{s.footerText}</p>
            <ul className="inline">{social.map(([n, u]) => <li key={n}><A href={u}>{n}</A></li>)}</ul>
          </div>
          <div><p className="foot-h">Contact</p><Details /></div>
        </div>
        <div className="foot-links">
          {g.areas.map((a) => (
            <div key={a.area}><p className="foot-h"><a href={a.path}>{a.name}</a></p><ul>{a.services.map((x) => <li key={x.path}><a href={x.path}>{x.name}</a></li>)}</ul></div>
          ))}
          <div><p className="foot-h">Company</p><ul>{['about', 'industries', 'cases', 'blog', 'contact'].map(L)}</ul></div>
        </div>
        <div className="foot-end"><p>© {new Date().getFullYear()} {s.companyName}</p><ul className="inline">{['privacy', 'terms'].map(L)}</ul></div>
      </div>
    </footer>
  );
}

export function QuickBar() {
  const g = useGlobals();
  return <div className="quickbar"><a href={g.links.contact?.path}>Get a quote</a><A href={wa(g.settings, 'Hello, I would like to ask about your services.')}>WhatsApp</A></div>;
}

export function LeadForm({ service = '', intent = 'quote' }) {
  const g = useGlobals(), id = useId(), opened = useRef(0);
  const [kind, setKind] = useState(intent), [errors, setErrors] = useState({}), [state, setState] = useState('idle'), [fail, setFail] = useState('');
  const doneRef = useRef(null), form = useRef(null);
  useEffect(() => { opened.current = Date.now(); }, []);
  useEffect(() => { if (state === 'done') doneRef.current?.focus(); }, [state]);
  async function send(e) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget));
    setState('sending'); setFail(''); setErrors({});
    try {
      const r = await fetch('/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...d, intent: kind, elapsed: Date.now() - opened.current, source: visitSource() }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        setErrors(j.errors || {}); setFail(j.error || 'Your message was not sent. Try again, or message us on WhatsApp.'); setState('idle');
        const first = Object.keys(j.errors || {})[0];
        if (first) form.current?.elements[first]?.focus();
        return;
      }
      track('generate_lead', { lead_type: kind, service: d.service }); setState('done');
    } catch { setFail('You seem to be offline. Check your connection and try again.'); setState('idle'); }
  }
  if (state === 'done') return <div className="form form-done" ref={doneRef} tabIndex={-1} role="status"><p className="big">Message sent.</p><p>Someone from the team will reply by email or phone. If it is urgent, <A href={wa(g.settings)}>message us on WhatsApp</A>.</p></div>;
  const F = ({ name, label, children, optional }) => (
    <div className={errors[name] ? 'field bad' : 'field'}>
      <label htmlFor={id + name}>{label}{optional && <i> (optional)</i>}</label>{children}
      {errors[name] && <p className="err" id={`${id + name}e`}>{errors[name]}</p>}
    </div>
  );
  const p = (name) => ({ id: id + name, name, 'aria-invalid': !!errors[name] || undefined, 'aria-describedby': errors[name] ? `${id + name}e` : undefined });
  return (
    <form className="form" onSubmit={send} ref={form} noValidate>
      <fieldset className="switch"><legend>What would you like?</legend>
        {[['quote', 'A quote'], ['consultation', 'A consultation']].map(([v, t]) => <label key={v}><input type="radio" name="kind" value={v} checked={kind === v} onChange={() => setKind(v)} /><span>{t}</span></label>)}
      </fieldset>
      <div className="row">
        {F({ name: 'name', label: 'Your name', children: <input {...p('name')} autoComplete="name" required /> })}
        {F({ name: 'email', label: 'Email', children: <input {...p('email')} type="email" autoComplete="email" required /> })}
      </div>
      <div className="row">
        {F({ name: 'phone', label: 'Phone or WhatsApp', optional: true, children: <input {...p('phone')} type="tel" autoComplete="tel" /> })}
        {F({ name: 'company', label: 'Company or website', optional: true, children: <input {...p('company')} autoComplete="organization" /> })}
      </div>
      {F({ name: 'service', label: 'Service', children: (
        <select {...p('service')} defaultValue={service}>
          <option value="">Not sure yet</option>
          {g.areas.map((a) => <optgroup key={a.area} label={a.name}><option value={a.name}>{a.name} (general)</option>{a.services.map((s) => <option key={s.path}>{s.name}</option>)}</optgroup>)}
        </select>) })}
      {kind === 'consultation' && F({ name: 'preferredTime', label: 'Day and time that suits you, with your time zone', optional: true, children: <input {...p('preferredTime')} /> })}
      {F({ name: 'message', label: 'What do you need?', children: <textarea {...p('message')} rows="4" required /> })}
      <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {fail && <p className="err" role="alert">{fail}</p>}
      <button className="btn" disabled={state === 'sending'}>{state === 'sending' ? 'Sending' : kind === 'quote' ? 'Ask for a quote' : 'Request a consultation'}</button>
      {g.links.privacy && <p className="small">We use your details only to reply. See our <a href={g.links.privacy.path}>privacy policy</a>.</p>}
    </form>
  );
}
