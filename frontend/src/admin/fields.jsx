import { useEffect, useId, useState } from 'react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import { TableKit } from '@tiptap/extension-table';
import { api, slugify } from './api.js';
import { Dialog } from './ui.jsx';

const refs = {};
export const dropRefs = () => Object.keys(refs).forEach((k) => delete refs[k]);
const loadRef = (name) => (refs[name] ||= api(`/admin/${name}`).then((r) => r.items).catch(() => { delete refs[name]; return []; }));
export function useRef_(name) {
  const [items, set] = useState(null);
  useEffect(() => { let on = true; if (name) loadRef(name).then((x) => on && set(x)); return () => { on = false; }; }, [name]);
  return items;
}

export function MediaPicker({ onPick, onClose }) {
  const [items, set] = useState(null), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  useEffect(() => { api('/admin/media').then((r) => set(r.items), (e) => setErr(e.message)); }, []);
  const up = async (file) => {
    if (!file) return;
    setBusy(true); setErr('');
    const form = new FormData(); form.append('file', file);
    try { onPick(await api('/admin/upload', { method: 'POST', form })); } catch (e) { setErr(e.message); setBusy(false); }
  };
  return <Dialog title="Choose an image" onClose={onClose}>
    <label className="drop" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); up(e.dataTransfer.files[0]); }}>
      <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(e) => up(e.target.files[0])} disabled={busy} />
      {busy ? 'Uploading and compressing' : 'Upload an image, or drop one here'}</label>
    {err && <p className="error" role="alert">{err}</p>}
    <div className="media">{items?.map((m) => <button type="button" key={m._id} onClick={() => onPick(m)}><img src={m.small} alt={m.alt || m.name} loading="lazy" /></button>)}</div>
    {items && !items.length && <p className="muted">Images you upload will be kept here for reuse.</p>}
  </Dialog>;
}

function ImageField({ v, set }) {
  const [open, setOpen] = useState(false), id = useId();
  return <div className="image-field">
    {v?.url && <img src={v.small || v.url} alt="" />}
    <div className="btn-row"><button type="button" className="b" onClick={() => setOpen(true)}>{v?.url ? 'Change image' : 'Choose image'}</button>{v?.url && <button type="button" className="b quiet" onClick={() => set(null)}>Remove</button>}</div>
    {v?.url && <><label htmlFor={id}>Alt text: describe the image</label><input id={id} value={v.alt || ''} onChange={(e) => set({ ...v, alt: e.target.value })} /></>}
    {open && <MediaPicker onClose={() => setOpen(false)} onPick={(m) => { set({ url: m.url, small: m.small, alt: m.alt || '', width: m.width, height: m.height }); setOpen(false); }} />}
  </div>;
}

function Rich({ v, set, label }) {
  const [ask, setAsk] = useState(null);
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [2, 3, 4] }, link: { openOnClick: false, defaultProtocol: 'https' } }), Image, TableKit.configure({ table: { resizable: false } })],
    content: v || '', onUpdate: ({ editor: e }) => set(e.isEmpty ? '' : e.getHTML()),
    editorProps: { attributes: { 'aria-label': label, role: 'textbox', 'aria-multiline': 'true' } },
  });
  const on = useEditorState({ editor, selector: ({ editor: e }) => (e ? { h2: e.isActive('heading', { level: 2 }), h3: e.isActive('heading', { level: 3 }), b: e.isActive('bold'), i: e.isActive('italic'), ul: e.isActive('bulletList'), ol: e.isActive('orderedList'), q: e.isActive('blockquote'), a: e.isActive('link'), t: e.isActive('table') } : {}) });
  if (!editor) return null;
  const c = () => editor.chain().focus();
  const B = ({ k, children, act }) => <button type="button" aria-pressed={k ? !!on[k] : undefined} className={on[k] ? 'on' : ''} onMouseDown={(e) => e.preventDefault()} onClick={act}>{children}</button>;
  return <div className="rich">
    <div className="tools" role="toolbar" aria-label="Formatting">
      {B({ k: 'h2', children: 'H2', act: () => c().toggleHeading({ level: 2 }).run() })}{B({ k: 'h3', children: 'H3', act: () => c().toggleHeading({ level: 3 }).run() })}
      {B({ k: 'b', children: 'Bold', act: () => c().toggleBold().run() })}{B({ k: 'i', children: 'Italic', act: () => c().toggleItalic().run() })}
      {B({ k: 'ul', children: 'Bullets', act: () => c().toggleBulletList().run() })}{B({ k: 'ol', children: 'Numbers', act: () => c().toggleOrderedList().run() })}
      {B({ k: 'q', children: 'Quote', act: () => c().toggleBlockquote().run() })}
      {B({ k: 'a', children: 'Link', act: () => setAsk({ type: 'link', url: editor.getAttributes('link').href || '' }) })}
      {B({ children: 'Image', act: () => setAsk({ type: 'image' }) })}
      {B({ children: 'Table', act: () => c().insertTable({ rows: 3, cols: 2, withHeaderRow: true }).run() })}
      {on.t && <>{B({ children: 'Add row', act: () => c().addRowAfter().run() })}{B({ children: 'Add column', act: () => c().addColumnAfter().run() })}{B({ children: 'Delete row', act: () => c().deleteRow().run() })}{B({ children: 'Delete table', act: () => c().deleteTable().run() })}</>}
      {B({ children: 'Undo', act: () => c().undo().run() })}
    </div>
    <EditorContent editor={editor} />
    {ask?.type === 'link' && <Dialog title="Link" onClose={() => setAsk(null)}>
      <div className="fields"><label>Address<input autoFocus value={ask.url} onChange={(e) => setAsk({ ...ask, url: e.target.value })} placeholder="/services/seo-services/ or https://" /></label>
        <p className="muted">Select some words first, then add the link. Start with a slash for a page on this site.</p>
        <div className="btn-row"><button type="button" className="b main" onClick={() => { const u = ask.url.trim(); (u ? c().extendMarkRange('link').setLink({ href: u, target: /^https?:/.test(u) ? '_blank' : null }) : c().extendMarkRange('link').unsetLink()).run(); setAsk(null); }}>Save link</button>{on.a && <button type="button" className="b quiet" onClick={() => { c().extendMarkRange('link').unsetLink().run(); setAsk(null); }}>Remove link</button>}</div></div></Dialog>}
    {ask?.type === 'image' && !ask.img && <MediaPicker onClose={() => setAsk(null)} onPick={(m) => setAsk({ type: 'image', img: m, alt: m.alt || '' })} />}
    {ask?.img && <Dialog title="Describe the image" onClose={() => setAsk(null)}><div className="fields"><img src={ask.img.small} alt="" className="thumb" /><label>Alt text<input autoFocus value={ask.alt} onChange={(e) => setAsk({ ...ask, alt: e.target.value })} /></label><button type="button" className="b main" onClick={() => { c().setImage({ src: ask.img.url, alt: ask.alt, width: ask.img.width, height: ask.img.height }).run(); setAsk(null); }}>Insert image</button></div></Dialog>}
  </div>;
}

function List({ f, v, set }) {
  const rows = v || [], [open, setOpen] = useState(-1);
  const move = (i, by) => { const a = [...rows]; [a[i], a[i + by]] = [a[i + by], a[i]]; set(a); setOpen(open === i ? i + by : open); };
  const fieldsFor = (r) => f.of.filter((x) => !x.when || x.when(r));
  return <div className="list">
    {rows.map((r, i) => <div className={open === i ? 'li open' : 'li'} key={i}>
      <div className="li-head">
        <button type="button" className="li-title" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>{f.tag?.(r) && <small>{f.tag(r)}</small>}{r[f.title] || 'Untitled'}{r.hidden && <em>Hidden</em>}</button>
        <button type="button" disabled={!i} onClick={() => move(i, -1)} aria-label={`Move ${r[f.title] || 'item'} up`}>Up</button>
        <button type="button" disabled={i === rows.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${r[f.title] || 'item'} down`}>Down</button>
        <button type="button" onClick={() => { set(rows.filter((_, j) => j !== i)); setOpen(-1); }} aria-label={`Remove ${r[f.title] || 'item'}`}>Remove</button>
      </div>
      {open === i && <div className="fields li-body">{fieldsFor(r).map((x) => <Field key={x.name} f={x} d={r} set={(k, val) => set(rows.map((o, j) => (j === i ? { ...o, [k]: val } : o)))} />)}</div>}
    </div>)}
    <button type="button" className="b" onClick={() => { set([...rows, f.blank ? f.blank() : {}]); setOpen(rows.length); }}>{f.add}</button>
  </div>;
}

const local = (iso) => { if (!iso) return ''; const d = new Date(iso); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); };

export function Field({ f, d, set, schema }) {
  const id = useId(), v = d[f.name], put = (x) => set(f.name, x), list = useRef_(f.type === 'ref' ? f.ref : f.type === 'area' ? 'services' : null);
  if (f.when && !f.when(d)) return null;
  const p = { id, value: v ?? '', onChange: (e) => put(e.target.value), required: f.req, 'aria-describedby': f.hint ? `${id}h` : undefined };
  let el, group = false;
  switch (f.type) {
    case 'textarea': el = <textarea {...p} rows={3} />; break;
    case 'rich': group = true; el = <Rich v={v} set={put} label={f.label} />; break;
    case 'image': group = true; el = <ImageField v={v} set={put} />; break;
    case 'list': group = true; el = <List f={f} v={v} set={put} />; break;
    case 'sections': group = true; el = <List f={{ of: schema.section, title: 'heading', add: 'Add a section', tag: (r) => schema.section[0].options.find(([k]) => k === r.layout)?.[1], blank: () => ({ layout: 'text', heading: '', items: [] }) }} v={v} set={put} />; break;
    case 'bool': return <label className="check"><input type="checkbox" checked={!!v} onChange={(e) => put(e.target.checked)} /> {f.label}</label>;
    case 'select': el = <select {...p}>{f.options.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>; break;
    case 'ref': el = <select {...p} value={(v && typeof v === 'object' ? v._id : v) || ''} disabled={!list}><option value="">{f.req ? 'Choose one' : 'None'}</option>{list?.map((x) => <option key={x._id} value={f.value ? x[f.value] : x._id}>{x.name}</option>)}</select>; break;
    case 'area': el = <><input {...p} list={`${id}l`} /><datalist id={`${id}l`}>{list?.filter((x) => x.kind === 'category').map((x) => <option key={x._id} value={x.area}>{x.name}</option>)}</datalist></>; break;
    case 'color': el = <input {...p} type="color" value={v || '#e6b848'} />; break;
    case 'number': el = <input {...p} type="number" onChange={(e) => put(e.target.value === '' ? 0 : Number(e.target.value))} />; break;
    case 'datetime': el = <input {...p} type="datetime-local" value={local(v)} onChange={(e) => e.target.value && put(new Date(e.target.value).toISOString())} />; break;
    case 'password': el = <input {...p} type="password" autoComplete="new-password" />; break;
    case 'slug': el = <div className="slug"><span>{schema.prefix}</span><input {...p} disabled={f.lock?.(d)} onBlur={() => v && put(v.split('/').map(slugify).filter(Boolean).join('/'))} /></div>; break;
    default: el = <input {...p} className={f.big ? 'big' : ''} />;
  }
  const lab = <>{f.label}{f.req && <span className="req"> (required)</span>}</>;
  return <div className="f" role={group ? 'group' : undefined} aria-labelledby={group ? `${id}g` : undefined}>{group ? <p className="label" id={`${id}g`}>{lab}</p> : <label htmlFor={id}>{lab}</label>}{el}{f.hint && <p className="hint" id={`${id}h`}>{f.hint}</p>}</div>;
}
