import { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router';
import { api, slugify, when } from './api.js';
import { SCHEMAS, SETTINGS } from './schemas.js';
import { Field, dropRefs } from './fields.jsx';
import { SeoPanel } from './seo.jsx';
import { Dialog, UiProvider, useUi } from './ui.jsx';

const LEAD = [['new', 'New'], ['contacted', 'Contacted'], ['qualified', 'Qualified'], ['won', 'Won'], ['lost', 'Lost']];
const Badge = ({ v }) => <span className={`badge ${v}`}>{v}</span>;

function Login({ onIn }) {
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  const go = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { onIn(await api('/auth/login', { method: 'POST', body: Object.fromEntries(new FormData(e.currentTarget)) })); } catch (x) { setErr(x.message); setBusy(false); }
  };
  return <main className="login"><form onSubmit={go}>
    <img src="/brand/logo-192.webp" width="84" alt="" /><h1>Karayel AI admin</h1>
    <label>Email<input name="email" type="email" autoComplete="username" required autoFocus /></label>
    <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
    {err && <p className="error" role="alert">{err}</p>}
    <button className="b main" disabled={busy}>{busy ? 'Signing in' : 'Sign in'}</button>
    <a href="/">Back to the website</a>
  </form></main>;
}

function Dashboard({ user }) {
  const [d, set] = useState(null), [err, setErr] = useState('');
  useEffect(() => { api('/admin/summary').then(set, (e) => setErr(e.message)); }, []);
  if (err) return <p className="error">{err}</p>;
  if (!d) return <p className="muted">Loading</p>;
  return <>
    <header className="page-head"><h1>Hello{user.name && user.name !== 'Admin' ? `, ${user.name}` : ''}</h1><Link className="b main" to="/posts/new">Write an article</Link></header>
    <div className="stats"><Link to="/leads?status=new"><b>{d.newLeads}</b>new inquiries</Link><Link to="/leads"><b>{d.leads30}</b>inquiries in 30 days</Link><Link to="/posts?status=published"><b>{d.posts}</b>published articles</Link><Link to="/posts?status=draft"><b>{d.drafts}</b>drafts</Link></div>
    <div className="two">
      <section className="card"><h2>Latest inquiries</h2>{d.recent.length ? <ul className="plain">{d.recent.map((l) => <li key={l._id}><Link to={`/leads?open=${l._id}`}><b>{l.name}</b> {l.service || 'General question'}</Link><span>{when(l.createdAt)} <Badge v={l.status} /></span></li>)}</ul> : <p className="muted">When someone sends the contact form, it appears here.</p>}</section>
      <section className="card"><h2>Pages that bring inquiries</h2>{d.topPages.length ? <ul className="plain">{d.topPages.map((p) => <li key={p._id}><a href={p._id} target="_blank" rel="noreferrer">{p._id}</a><b>{p.n}</b></li>)}</ul> : <p className="muted">This list fills up as inquiries arrive.</p>}</section>
    </div>
  </>;
}

const get = (o, p) => p.split('.').reduce((x, k) => x?.[k], o);
function Cell({ row, col: [key, , kind] }) {
  const v = get(row, key);
  if (key === 'status') return <Badge v={v} />;
  if (kind === 'date') return when(v);
  if (Array.isArray(kind)) return kind.find(([k]) => k === v)?.[1] || v;
  return v ?? '';
}

function useList(res) {
  const [params, setParams] = useSearchParams(), [data, set] = useState(null), { toast } = useUi();
  const qs = params.toString();
  const load = useCallback(() => api(`/admin/${res}?${qs}`).then(set, (e) => toast(e.message, true)), [res, qs, toast]);
  useEffect(() => { set(null); load(); }, [load]);
  const put = (k, v) => { const n = new URLSearchParams(params); if (v) n.set(k, v); else n.delete(k); if (k !== 'page') n.delete('page'); setParams(n, { replace: true }); };
  return { data, params, put, load, set };
}
const Search = ({ params, put }) => <form className="search" role="search" onSubmit={(e) => { e.preventDefault(); put('q', new FormData(e.currentTarget).get('q')); }}><input name="q" type="search" aria-label="Search" placeholder="Search" defaultValue={params.get('q') || ''} /><button className="b">Search</button></form>;
const Pager = ({ data, params, put }) => (data?.pages > 1 ? <div className="btn-row"><button className="b" disabled={(+params.get('page') || 1) < 2} onClick={() => put('page', (+params.get('page') || 1) - 1)}>Previous</button><button className="b" disabled={(+params.get('page') || 1) >= data.pages} onClick={() => put('page', (+params.get('page') || 1) + 1)}>Next</button></div> : null);

function List() {
  const { res } = useParams(), s = SCHEMAS[res], nav = useNavigate(), { toast, confirm } = useUi();
  const { data, params, put, load } = useList(res);
  const del = async (r) => {
    if (!await confirm(`Delete "${r[s.name]}"? This cannot be undone.`, 'Delete')) return;
    try { await api(`/admin/${res}/${r._id}`, { method: 'DELETE' }); dropRefs(); toast('Deleted'); load(); } catch (e) { toast(e.message, true); }
  };
  const hasStatus = s.fields.some((f) => f.name === 'status');
  return <>
    <header className="page-head"><h1>{s.title}</h1><Link className="b main" to={`/${res}/new`}>Add {/^[aeiou]/.test(s.one) ? 'an' : 'a'} {s.one}</Link></header>
    <div className="bar"><Search key={res} params={params} put={put} />{hasStatus && <select aria-label="Filter by status" value={params.get('status') || ''} onChange={(e) => put('status', e.target.value)}><option value="">All</option><option value="published">Published</option><option value="draft">Drafts</option></select>}</div>
    {!data ? <p className="muted">Loading</p> : !data.items.length ? <p className="card muted">{params.size ? 'Nothing matches that search.' : s.empty || `Add your first ${s.one}.`}</p> :
      <div className="table"><table><thead><tr>{s.cols.map(([k, t]) => <th key={k}>{t}</th>)}<th><span className="vh">Actions</span></th></tr></thead>
        <tbody>{data.items.map((r) => <tr key={r._id}>{s.cols.map((c, i) => <td key={c[0]}>{i ? <Cell row={r} col={c} /> : <Link to={`/${res}/${r._id}`}><b><Cell row={r} col={c} /></b></Link>}</td>)}
          <td className="acts"><button className="link" onClick={() => nav(`/${res}/${r._id}`)}>Edit</button>{s.url && <a href={`${s.url(r)}${r.status === 'draft' ? '?preview=1' : ''}`} target="_blank" rel="noreferrer">View</a>}{!r.key && <button className="link red" onClick={() => del(r)}>Delete</button>}</td></tr>)}</tbody></table></div>}
    <Pager data={data} params={params} put={put} />
  </>;
}

function Edit() {
  const { res, id } = useParams(), s = SCHEMAS[res], nav = useNavigate(), { toast, confirm } = useUi(), isNew = id === 'new';
  const [d, setD] = useState(null), [busy, setBusy] = useState(false), [dirty, setDirty] = useState(false), auto = useRef(isNew), dirtyRef = useRef(false);
  dirtyRef.current = dirty;
  useEffect(() => { setD(null); setDirty(false); auto.current = isNew; if (isNew) setD(s.blank()); else api(`/admin/${res}/${id}`).then(setD, (e) => { toast(e.message, true); nav(`/${res}`); }); }, [res, id]); // eslint-disable-line
  useEffect(() => { const f = (e) => { if (dirtyRef.current) e.preventDefault(); }; addEventListener('beforeunload', f); return () => removeEventListener('beforeunload', f); }, []);
  const set = useCallback((k, v) => {
    setDirty(true);
    setD((o) => {
      const n = { ...o, [k]: v }, sl = s.fields.find((f) => f.type === 'slug');
      if (sl && k === sl.name) auto.current = false;
      if (sl && auto.current && k === sl.from) n[sl.name] = slugify(v);
      return n;
    });
  }, [s]);
  const save = async (status) => {
    const body = status ? { ...d, status } : d;
    const miss = s.fields.find((f) => f.req && !body[f.name]);
    if (miss) return toast(`Fill in "${miss.label}"`, true);
    setBusy(true);
    try {
      const r = await api(isNew ? `/admin/${res}` : `/admin/${res}/${id}`, { method: isNew ? 'POST' : 'PUT', body });
      dropRefs(); setDirty(false); dirtyRef.current = false; setD(r);
      toast(r.redirected ? 'Saved. The old address now redirects to the new one.' : status === 'published' ? 'Published' : 'Saved');
      if (isNew) nav(`/${res}/${r._id}`, { replace: true });
    } catch (e) { toast(e.message, true); }
    setBusy(false);
  };
  if (!d) return <p className="muted">Loading</p>;
  const main = s.fields.filter((f) => !f.side), side = s.fields.filter((f) => f.side), hasStatus = side.some((f) => f.name === 'status');
  const back = async () => { if (!dirty || await confirm('Leave without saving your changes?', 'Leave')) nav(`/${res}`); };
  return <form onSubmit={(e) => { e.preventDefault(); save(); }} noValidate key={d._id || 'new'}>
    <header className="page-head sticky"><div><button type="button" className="link" onClick={back}>Back to {s.title.toLowerCase()}</button><h1>{d[s.name] || `New ${s.one}`}</h1></div>
      <div className="btn-row">{s.url && !isNew && <a className="b" href={`${s.url(d)}${d.status === 'draft' ? '?preview=1' : ''}`} target="_blank" rel="noreferrer">{d.status === 'draft' ? 'Preview' : 'View page'}</a>}
        {hasStatus && d.status === 'draft' ? <><button className="b" disabled={busy}>Save draft</button><button type="button" className="b main" disabled={busy} onClick={() => save('published')}>Publish</button></> : <button className="b main" disabled={busy}>{busy ? 'Saving' : 'Save changes'}</button>}</div></header>
    <div className={side.length ? 'edit' : ''}>
      <section className="card fields">{main.map((f) => <Field key={f.name} f={f} d={d} set={set} schema={s} />)}</section>
      {side.length > 0 && <aside className="card fields">{side.map((f) => <Field key={f.name} f={f} d={d} set={set} schema={s} />)}</aside>}
    </div>
    {s.seo && <SeoPanel d={d} set={set} schema={s} Field={Field} />}
  </form>;
}

function Leads() {
  const { data, params, put, load } = useList('leads'), { toast, confirm } = useUi(), [cur, setCur] = useState(null);
  const open = params.get('open');
  useEffect(() => { if (open) api(`/admin/leads/${open}`).then(setCur, (e) => toast(e.message, true)); else setCur(null); }, [open, toast]);
  const change = async (l, patch) => { try { const r = await api(`/admin/leads/${l._id}`, { method: 'PUT', body: patch }); setCur((c) => c && r); toast('Saved'); load(); } catch (e) { toast(e.message, true); } };
  const del = async (l) => { if (!await confirm(`Delete the inquiry from ${l.name}? This cannot be undone.`, 'Delete')) return; try { await api(`/admin/leads/${l._id}`, { method: 'DELETE' }); put('open', ''); load(); toast('Deleted'); } catch (e) { toast(e.message, true); } };
  return <>
    <header className="page-head"><h1>Inquiries</h1><a className="b" href="/api/admin/leads.csv">Download as CSV</a></header>
    <div className="bar"><Search params={params} put={put} /><select aria-label="Filter by status" value={params.get('status') || ''} onChange={(e) => put('status', e.target.value)}><option value="">All</option>{LEAD.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></div>
    {!data ? <p className="muted">Loading</p> : !data.items.length ? <p className="card muted">{params.get('q') || params.get('status') ? 'Nothing matches.' : 'When someone sends the contact form, it appears here with the page and campaign they came from.'}</p> :
      <div className="table"><table><thead><tr><th>Name</th><th>Wants</th><th>Service</th><th>Came from</th><th>Date</th><th>Status</th></tr></thead><tbody>{data.items.map((l) => <tr key={l._id}><td><button className="link" onClick={() => put('open', l._id)}><b>{l.name}</b></button></td><td>{l.intent}</td><td>{l.service}</td><td>{l.source?.page}</td><td>{when(l.createdAt)}</td><td><Badge v={l.status} /></td></tr>)}</tbody></table></div>}
    <Pager data={data} params={params} put={put} />
    {cur && <Dialog title={cur.name} onClose={() => put('open', '')}>
      <dl className="dl"><dt>Email</dt><dd><a href={`mailto:${cur.email}`}>{cur.email}</a></dd>{[['Phone', cur.phone], ['Company', cur.company], ['Wants', cur.intent], ['Service', cur.service], ['Best time', cur.preferredTime], ['Sent from', cur.source?.page], ['First page', cur.source?.landing], ['Referred by', cur.source?.referrer], ['Campaign', cur.source?.utm]].filter(([, v]) => v).map(([k, v]) => [<dt key={k}>{k}</dt>, <dd key={`${k}v`}>{v}</dd>])}</dl>
      <p className="message">{cur.message}</p>
      <form className="fields" key={cur._id} onSubmit={(e) => { e.preventDefault(); change(cur, Object.fromEntries(new FormData(e.currentTarget))); }}><label>Status<select name="status" defaultValue={cur.status}>{LEAD.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label><label>Private notes<textarea name="notes" rows="3" defaultValue={cur.notes} /></label><div className="btn-row"><button className="b main">Save</button><button type="button" className="b quiet" onClick={() => del(cur)}>Delete</button></div></form>
    </Dialog>}
  </>;
}

function Media() {
  const { data, params, put, load } = useList('media'), { toast, confirm } = useUi(), [busy, setBusy] = useState(false);
  const up = async (files) => { setBusy(true); for (const file of files) { const form = new FormData(); form.append('file', file); try { await api('/admin/upload', { method: 'POST', form }); } catch (e) { toast(`${file.name}: ${e.message}`, true); } } setBusy(false); load(); };
  const del = async (m) => { if (!await confirm('Delete this image? Pages that use it will show a gap.', 'Delete')) return; try { await api(`/admin/media/${m._id}`, { method: 'DELETE' }); load(); } catch (e) { toast(e.message, true); } };
  return <><header className="page-head"><h1>Images</h1></header>
    <label className="drop"><input type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" disabled={busy} onChange={(e) => up([...e.target.files])} />{busy ? 'Uploading and compressing' : 'Upload images. They are resized and converted to WebP for speed.'}</label>
    <div className="media big">{data?.items.map((m) => <figure key={m._id}><img src={m.small} alt={m.alt || m.name} loading="lazy" /><input aria-label={`Alt text for ${m.name}`} placeholder="Alt text" defaultValue={m.alt} onBlur={(e) => e.target.value !== (m.alt || '') && api(`/admin/media/${m._id}`, { method: 'PUT', body: { alt: e.target.value } }).then(() => toast('Saved'), (x) => toast(x.message, true))} /><figcaption>{m.width} x {m.height}, {Math.round(m.bytes / 1024)} KB <button className="link red" onClick={() => del(m)}>Delete</button></figcaption></figure>)}</div>
    {data && !data.items.length && <p className="muted">No images yet.</p>}<Pager data={data} params={params} put={put} /></>;
}

function Settings({ user }) {
  const [d, setD] = useState(null), { toast } = useUi(), can = user.role === 'admin';
  useEffect(() => { api('/admin/settings').then((r) => setD(r || {}), (e) => toast(e.message, true)); }, [toast]);
  if (!d) return <p className="muted">Loading</p>;
  const save = async (e) => { e.preventDefault(); try { setD(await api('/admin/settings', { method: 'PUT', body: d })); toast('Saved'); } catch (x) { toast(x.message, true); } };
  return <form onSubmit={save}><header className="page-head sticky"><h1>Site settings</h1>{can && <button className="b main">Save changes</button>}</header>
    {!can && <p className="card">Only an admin can change these.</p>}
    <fieldset disabled={!can} className="stack">{SETTINGS.map(([t, fs]) => <section className="card" key={t}><h2>{t}</h2><div className="fields cols2">{fs.map(([name, label, type]) => <Field key={name} f={{ name, label, type }} d={d} set={(k, v) => setD((o) => ({ ...o, [k]: v }))} />)}</div></section>)}</fieldset></form>;
}

function Account({ user }) {
  const { toast } = useUi();
  const save = async (e) => { e.preventDefault(); const form = e.currentTarget, b = Object.fromEntries(new FormData(form)); if (b.next !== b.again) return toast('The two new passwords do not match', true); try { await api('/auth/password', { method: 'POST', body: b }); form.reset(); toast('Password changed. Other devices were signed out.'); } catch (x) { toast(x.message, true); } };
  return <><header className="page-head"><h1>My account</h1></header><form className="card fields narrow" onSubmit={save}><p>Signed in as <b>{user.email}</b></p><label>Current password<input name="current" type="password" autoComplete="current-password" required /></label><label>New password, at least 10 characters<input name="next" type="password" autoComplete="new-password" minLength={10} required /></label><label>New password again<input name="again" type="password" autoComplete="new-password" required /></label><button className="b main">Change password</button></form></>;
}

const Guard = ({ el: El }) => { const { res } = useParams(); return SCHEMAS[res] ? <El key={res} /> : <Navigate to="/" replace />; };
function Shell({ user, onOut }) {
  const loc = useLocation(), [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); scrollTo(0, 0); }, [loc.pathname]);
  const L = ({ to, children }) => <li><NavLink to={to} end={to === '/'}>{children}</NavLink></li>;
  const group = (g) => Object.entries(SCHEMAS).filter(([, s]) => s.group === g && (!s.admin || user.role === 'admin')).map(([k, s]) => L({ to: `/${k}`, children: s.title }));
  const keyed = (a) => a.map((x, i) => <span className="contents" key={i}>{x}</span>);
  return <div className="shell">
    <nav className={open ? 'side open' : 'side'} aria-label="Admin">
      <div className="side-top"><Link to="/" className="brand"><img src="/brand/logo-96.webp" width="34" alt="" />Karayel AI</Link><button className="b side-btn" aria-expanded={open} onClick={() => setOpen(!open)}>Menu</button></div>
      <div className="side-links">
        <ul>{L({ to: '/', children: 'Overview' })}{L({ to: '/leads', children: 'Inquiries' })}</ul>
        <p>Content</p><ul>{keyed(group('Content'))}{L({ to: '/media', children: 'Images' })}</ul>
        <p>Trust</p><ul>{keyed(group('Trust'))}</ul>
        <p>Site</p><ul>{L({ to: '/settings', children: 'Site settings' })}{keyed(group('Site'))}{L({ to: '/account', children: 'My account' })}</ul>
        <ul className="side-end"><li><a href="/" target="_blank" rel="noreferrer">Open the website</a></li><li><button onClick={onOut}>Sign out</button></li></ul>
      </div>
    </nav>
    <main><Routes>
      <Route path="/" element={<Dashboard user={user} />} /><Route path="/leads" element={<Leads />} /><Route path="/media" element={<Media />} />
      <Route path="/settings" element={<Settings user={user} />} /><Route path="/account" element={<Account user={user} />} />
      <Route path="/:res" element={<Guard el={List} />} /><Route path="/:res/:id" element={<Guard el={Edit} />} /><Route path="*" element={<Navigate to="/" replace />} />
    </Routes></main>
  </div>;
}

function Root() {
  const [user, setUser] = useState(undefined);
  useEffect(() => { api('/auth/me').then(setUser, () => setUser(null)); const f = () => setUser(null); addEventListener('signed-out', f); return () => removeEventListener('signed-out', f); }, []);
  if (user === undefined) return null;
  if (!user) return <Login onIn={setUser} />;
  return <Shell user={user} onOut={async () => { await api('/auth/logout', { method: 'POST' }).catch(() => {}); setUser(null); }} />;
}
createRoot(document.getElementById('root')).render(<BrowserRouter basename="/admin"><UiProvider><Root /></UiProvider></BrowserRouter>);
