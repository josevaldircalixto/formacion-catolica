// Gera os derivados responsivos (WebP), as prévias sociais (JPEG 1200x630) e o manifesto.
// Fonte de cada imagem, em ordem de preferência:
//   1) images/originals/<id>.png|webp|jpg — imagem final (ChatGPT, API ou foto)
//   2) images/fallback/<id>.svg   — composição autoral provisória
// Roda sozinho antes de `dev` e `build`; não faz nenhuma chamada de rede.

import { existsSync, mkdirSync, writeFileSync, readFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { IMAGES } from './image-prompts.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(root, 'public', 'img');
const MANIFEST = join(root, 'src', 'data', 'images.json');
const WIDTHS = [480, 768, 1080, 1536];
const MAX_W = 1536;
// Ponto de interesse para o recorte 1200x630 das prévias sociais (x, y em 0–1).
const OG_FOCUS = { portada: [0.5, 0.3], temperamentos: [0.55, 0.4], demonologia: [0.4, 0.35], templarios: [0.6, 0.3] };

mkdirSync(join(OUT, 'og'), { recursive: true });

const previous = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : {};
const manifest = {};

for (const { id } of IMAGES) {
  const png = ['png', 'webp', 'jpg', 'jpeg'].map((e) => join(root, 'images', 'originals', `${id}.${e}`)).find(existsSync) ?? '';
  const svg = join(root, 'images', 'fallback', `${id}.svg`);
  const fromApi = Boolean(png);
  const src = fromApi ? png : svg;
  if (!existsSync(src)) throw new Error(`Sem fonte para a imagem "${id}"`);
  const mtime = statSync(src).mtimeMs;
  const version = Math.round(mtime).toString(36);

  // Mantém a proporção real da imagem e nunca amplia: só gera larguras até o tamanho de origem.
  const meta = await sharp(src, { density: 144 }).metadata();
  const srcW = Math.min(meta.width, MAX_W);
  const base = await sharp(src, { density: 144 }).resize({ width: srcW }).flatten({ background: '#F8F5EF' }).png().toBuffer();
  const { width: baseW, height: baseH } = await sharp(base).metadata();
  const widths = [...new Set([...WIDTHS.filter((w) => w < baseW), baseW])];

  const prev = previous[id];
  const upToDate =
    prev && prev.version === version && widths.every((w) => existsSync(join(OUT, `${id}-${w}.webp`)));

  if (!upToDate) {
    for (const w of widths) {
      await sharp(base).resize(w).webp({ quality: 82 }).toFile(join(OUT, `${id}-${w}.webp`));
    }
    // Prévia social 1200x630, recortada em torno do ponto de interesse.
    const [fx, fy] = OG_FOCUS[id] ?? [0.5, 0.5];
    const scale = Math.max(1200 / baseW, 630 / baseH);
    const sw = Math.round(baseW * scale), sh = Math.round(baseH * scale);
    const left = Math.min(Math.max(Math.round(sw * fx - 600), 0), sw - 1200);
    const top = Math.min(Math.max(Math.round(sh * fy - 315), 0), sh - 630);
    await sharp(base)
      .resize(sw, sh)
      .extract({ left, top, width: 1200, height: 630 })
      .jpeg({ quality: 84, mozjpeg: true })
      .toFile(join(OUT, 'og', `${id}.jpg`));
  }

  manifest[id] = {
    source: fromApi ? 'api' : 'svg',
    version,
    width: baseW,
    height: baseH,
    widths,
    og: `/img/og/${id}.jpg`,
  };
  console.log(`${id}: ${fromApi ? 'imagem original (images/originals)' : 'composição SVG provisória'}${upToDate ? ' (sem mudanças)' : ''}`);
}

writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
