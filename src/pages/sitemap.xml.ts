import type { APIRoute } from 'astro';
import { courses } from '../data/courses';
import { siteUrl } from '../lib/seo';

// O sitemap só lista URLs quando SITE_URL está definido (nada de domínio fictício).
export const GET: APIRoute = () => {
  const paths = ['/', ...courses.map((c) => `/${c.slug}/`)];
  const urls = siteUrl ? paths.map((p) => `  <url><loc>${siteUrl}${p}</loc></url>`).join('\n') : '';
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}${urls ? '\n' : ''}</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
