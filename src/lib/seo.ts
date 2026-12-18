import imagesManifest from '../data/images.json';
import type { ImageKey } from '../data/courses';

type ManifestEntry = { source: 'api' | 'svg'; version: string; width: number; height: number; widths: number[]; og: string };
const manifest = imagesManifest as Record<ImageKey, ManifestEntry>;

/** Domínio definitivo (string sem barra final) ou undefined na prévia. */
export const siteUrl: string | undefined = import.meta.env.SITE ? String(import.meta.env.SITE).replace(/\/+$/, '') : undefined;

export const indexable = Boolean(siteUrl);

export function absolute(path: string): string | undefined {
  return siteUrl ? new URL(path, siteUrl + '/').toString() : undefined;
}

export function image(key: ImageKey) {
  const m = manifest[key];
  const src = (w: number) => `/img/${key}-${w}.webp?v=${m.version}`;
  return {
    source: m.source,
    width: m.width,
    height: m.height,
    src: src(m.widths.find((w) => w >= 768) ?? m.widths[m.widths.length - 1]),
    srcset: m.widths.map((w) => `${src(w)} ${w}w`).join(', '),
    og: m.og,
  };
}
