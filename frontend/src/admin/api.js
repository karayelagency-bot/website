export async function api(path, { method = 'GET', body, form } = {}) {
  let r;
  try {
    r = await fetch(`/api${path}`, { method, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: form || (body ? JSON.stringify(body) : undefined) });
  } catch { throw new Error('The server cannot be reached. Check that the website is running.'); }
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && path !== '/auth/login' && path !== '/auth/me') window.dispatchEvent(new Event('signed-out'));
  if (!r.ok) throw Object.assign(new Error(j.error || 'Something went wrong. Try again.'), { status: r.status });
  return j;
}
export const slugify = (s = '') => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/, '');
export const when = (d) => (d ? new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '');
