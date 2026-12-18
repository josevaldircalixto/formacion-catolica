import type { APIRoute } from 'astro';
import { siteUrl } from '../lib/seo';

// Sem SITE_URL (prévia), bloqueia tudo. Com o domínio definitivo, libera e aponta o sitemap.
export const GET: APIRoute = () => {
  const body = siteUrl
    ? `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`
    : `# Prévia sem SITE_URL: indexação desativada.\nUser-agent: *\nDisallow: /\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
