import { hydrateRoot } from 'react-dom/client';
import App from './site/App.jsx';
import { startTracking } from './site/track.js';

const page = JSON.parse(document.getElementById('state').textContent);
hydrateRoot(document.getElementById('root'), <App page={page} />);
startTracking(page);
reveal();

// Sections and cards rise into place as they scroll into view. Skipped for people who turn motion off.
function reveal() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const sel = '.cards li, .trade-cards article, .area, .case, .post, .chapter';
  const io = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll(sel).forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight * 0.92) return; // already on screen: leave it alone
    const sibs = [...el.parentElement.children].filter((x) => x.matches(sel));
    el.style.setProperty('--d', `${Math.min(sibs.indexOf(el), 5) * 70}ms`);
    el.classList.add('rv'); io.observe(el);
  });
}
