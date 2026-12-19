// Real photos from Pexels (free under the Pexels License). Files are in frontend/public/photos.
import fs from 'node:fs';
const sizes = JSON.parse(fs.readFileSync(new URL('./photo-sizes.json', import.meta.url), 'utf8'));
export const photo = (name, alt) => {
  const [width, height] = sizes[name];
  return { url: `/photos/${name}.webp`, small: `/photos/${name}-800.webp`, alt, width, height };
};
