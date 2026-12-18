// @ts-check
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

// SITE_URL = domínio definitivo (ex.: https://cursos.seudominio.com).
// Sem ele, o build gera uma prévia com noindex, sem canonical nem URLs públicas.
const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');
const raw = (process.env.SITE_URL ?? env.SITE_URL ?? '').trim().replace(/\/+$/, '');
const site = /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}$/i.test(raw) ? raw : undefined;

if (raw && !site) {
  console.warn(`[config] SITE_URL ignorado (use https://dominio, sem caminho): "${raw}"`);
}

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  compressHTML: true,
  devToolbar: { enabled: false },
});
