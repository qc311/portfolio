// Resolve image paths written in MDX blocks, e.g. <Figure src="projects/abaka/booth.jpg" />,
// to optimized Astro images. Paths are relative to the /assets folder.
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>(
  '/assets/**/*.{jpg,jpeg,png,webp,avif,gif,JPG,JPEG,PNG,WEBP}',
  { eager: true },
);

export function getAsset(path: string): ImageMetadata {
  const clean = path.replace(/^\/+/, '').replace(/^assets\//, '');
  const hit = files[`/assets/${clean}`];
  if (!hit) {
    throw new Error(`[images] Not found: /assets/${clean} — check the path and file extension.`);
  }
  return hit.default;
}
