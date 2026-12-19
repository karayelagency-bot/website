const text = (h = '') => h.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

export function seoChecks(d, schema) {
  const title = d.metaTitle || '', desc = d.metaDescription || '', h1 = d[schema.h1 || schema.name] || '';
  const html = [d.body, ...(d.sections || []).filter((s) => !s.hidden).map((s) => `${s.heading ? `<h2>${s.heading}</h2>` : ''}${(s.items || []).map((i) => `<h3>${i.title}</h3>${i.text || ''}`).join('')}${s.body || ''}`)].join('')
    + (d.includes || []).map((i) => ` ${i.title} ${i.text}`).join('') + (d.steps || []).map((i) => ` ${i.title} ${i.text}`).join('') + (d.faqs || []).map((f) => ` ${f.q} ${f.a}`).join('');
  const words = text(html).split(' ').filter(Boolean).length;
  const levels = [...(d.body || '').matchAll(/<h([1-6])/g)].map((m) => +m[1]);
  let prev = 1; const skip = levels.some((l) => { const bad = l > prev + 1; prev = l; return bad; });
  const imgs = [...(d.body || '').matchAll(/<img[^>]*>/g)].map((m) => m[0]);
  const noAlt = imgs.filter((i) => !/alt="[^"]+"/.test(i)).length + [d.cover, d.image].filter((i) => i?.url && !i.alt).length;
  const links = [...html.matchAll(/href="(\/[^"]*)"/g)].length + (d.relatedService ? 1 : 0);
  const out = [
    [h1.length > 0 && h1.length <= 70, h1 ? (h1.length > 70 ? `H1 is ${h1.length} characters. Aim for 70 or fewer.` : 'One H1, good length') : 'Add an H1 heading'],
    [title.length >= 30 && title.length <= 60, title ? `Meta title: ${title.length} of 30 to 60 characters` : 'Write a meta title'],
    [desc.length >= 110 && desc.length <= 160, desc ? `Meta description: ${desc.length} of 110 to 160 characters` : 'Write a meta description'],
    [!skip, skip ? 'A heading level is skipped. Use H2, then H3.' : 'Headings are in order'],
    [!noAlt, noAlt ? `${noAlt} image${noAlt > 1 ? 's need' : ' needs'} alt text` : 'Images have alt text'],
  ];
  if (schema.fields.some((f) => f.type === 'rich' || f.type === 'sections') && d.key !== 'blog') {
    out.push([words >= 300, `${words} words${words < 300 ? '. That is short for a page you want people to find.' : ''}`]);
    out.push([links > 0, links ? `${links} internal link${links > 1 ? 's' : ''}` : 'Link to at least one other page on the site']);
  }
  return out;
}

export function SeoPanel({ d, set, schema, Field }) {
  const checks = seoChecks(d, schema), good = checks.filter(([ok]) => ok).length;
  return (
    <section className="card">
      <h2>Search engine settings</h2>
      <div className="seo">
        <div className="fields">
          <Field f={{ name: 'metaTitle', label: `Meta title (${(d.metaTitle || '').length}/60)` }} d={d} set={set} />
          <Field f={{ name: 'metaDescription', label: `Meta description (${(d.metaDescription || '').length}/160)`, type: 'textarea' }} d={d} set={set} />
          <details><summary>Advanced</summary><div className="fields">
            <Field f={{ name: 'ogImage', label: 'Image for shared links', type: 'image' }} d={d} set={set} />
            <Field f={{ name: 'canonical', label: 'Canonical address', hint: 'Leave empty unless this page copies another one' }} d={d} set={set} />
            <Field f={{ name: 'alternates', label: 'Versions for other countries (hreflang)', type: 'list', add: 'Add a version', title: 'hreflang', of: [{ name: 'hreflang', label: 'Language and country, such as en-GB' }, { name: 'path', label: 'Address, such as /uk/amazon-services/' }], hint: 'List every version, including this page, on each of the pages' }} d={d} set={set} />
            <Field f={{ name: 'noindex', label: 'Hide this page from Google', type: 'bool' }} d={d} set={set} />
          </div></details>
        </div>
        <div>
          <p className="label">Preview on Google</p>
          <div className="snippet"><span>karayelai.com{schema.url(d).replace(/\/$/, '').replace(/\//g, ' › ')}</span><b>{d.metaTitle || d[schema.h1 || schema.name] || 'Page title'}</b><p>{(d.metaDescription || 'Your meta description appears here.').slice(0, 160)}</p></div>
          <p className="label">{good} of {checks.length} checks passed</p>
          <ul className="checks">{checks.map(([ok, t]) => <li key={t} className={ok ? 'ok' : 'fix'}><span>{ok ? 'OK' : 'Fix'}</span>{t}</li>)}</ul>
        </div>
      </div>
    </section>
  );
}
