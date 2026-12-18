// Gera preview/prevista.html: as quatro páginas do build em um único arquivo,
// navegáveis por âncora (#inicio, #temperamentos…). Serve apenas para revisão
// em ambientes que não hospedam várias rotas. O site real é a pasta dist/.
// Uso: npm run build && node tools/build-preview.mjs

import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { courses } from '../src/data/courses.ts';
const manifest = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'images.json'), 'utf8'));

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const b64 = (p) => readFileSync(join(dist, p)).toString('base64');

const views = [{ id: 'inicio', file: 'index.html' }, ...courses.map((c) => ({ id: c.slug, file: `${c.slug}/index.html` }))];
const slugs = new Set(courses.map((c) => c.slug));

let css = readdirSync(join(dist, '_astro'))
  .filter((f) => f.endsWith('.css'))
  .map((f) => readFileSync(join(dist, '_astro', f), 'utf8'))
  .join('\n');
css = css.replace(/url\((['"]?)\/fonts\/([\w-]+\.woff2)\1\)/g, (_, q, f) => `url(data:font/woff2;base64,${b64('fonts/' + f)})`);

const imgCache = {};
const dataImg = (key) => (imgCache[key] ??= `data:image/webp;base64,${b64(`img/${key}-${manifest[key].widths.at(-1)}.webp`)}`);

const fixLinks = (html, id) =>
  html
    // imagens: um único data URI por imagem
    .replace(/src="\/img\/([a-z]+)-\d+\.webp\?v=\w+"/g, (_, k) => `src="${dataImg(k)}"`)
    .replace(/\ssrcset="[^"]*"/g, '')
    .replace(/\ssizes="[^"]*"/g, '')
    // ids e âncoras internas ganham prefixo da página
    .replace(/\sid="([\w-]+)"/g, (_, x) => ` id="${id}-${x}"`)
    .replace(/aria-labelledby="([\w-]+)"/g, (_, x) => `aria-labelledby="${id}-${x}"`)
    .replace(/href="#([\w-]+)"/g, (_, x) => `href="#${id}-${x}"`)
    // rotas → âncoras
    .replace(/href="\/#cursos"/g, 'href="#inicio-cursos"')
    .replace(/href="\/"/g, 'href="#inicio"')
    .replace(/href="\/([\w-]+)\/"/g, (m, s) => (slugs.has(s) ? `href="#${s}"` : m));

const pages = views.map(({ id, file }) => {
  const html = readFileSync(join(dist, file), 'utf8');
  const main = html.match(/<main[^>]*>([\s\S]*?)<\/main>/)[1];
  const title = html.match(/<title>(.*?)<\/title>/)[1];
  return { id, title, main: fixLinks(main, id) };
});

const home = readFileSync(join(dist, 'index.html'), 'utf8');
const header = fixLinks(home.match(/<header[\s\S]*?<\/header>/)[0], 'inicio').replace('href="#inicio-cursos"', 'href="#inicio-cursos"');
const footer = fixLinks(home.match(/<footer[\s\S]*?<\/footer>/)[0], 'inicio');

const out = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Formación Católica — prévia do site</title>
<meta name="claude:search" content="Prévia navegável de um site de venda de cursos católicos em espanhol: um catálogo com três cursos e uma página de venda para cada um. Visual editorial em marfim, azul profundo e vinho, com ilustrações em arco românico. Também chamado de landing page ou página de vendas de cursos online.">
<style>${css}
.view[hidden]{display:none!important}
</style>
</head>
<body>
<a class="skip-link" href="#contenido">Saltar al contenido</a>
${header}
<main id="contenido" tabindex="-1">
${pages.map((p) => `<div class="view" id="${p.id}" data-title="${p.title.replace(/"/g, '&quot;')}" hidden>${p.main}</div>`).join('\n')}
</main>
${footer}
<script>
{
  const views = [...document.querySelectorAll('.view')];
  const show = () => {
    const h = decodeURIComponent(location.hash.slice(1)) || 'inicio';
    const el = document.getElementById(h);
    const view = el ? (el.classList.contains('view') ? el : el.closest('.view')) : views[0];
    views.forEach((v) => (v.hidden = v !== view));
    document.title = view.dataset.title;
    document.querySelectorAll('[data-sticky-bar]').forEach((b) => (b.hidden = true));
    if (el && el !== view) el.scrollIntoView();
    else window.scrollTo(0, 0);
    watchBar(view);
  };
  let io = [];
  const watchBar = (view) => {
    io.forEach((o) => o.disconnect());
    io = [];
    const bar = view.querySelector('[data-sticky-bar]');
    const first = view.querySelector('[data-offer="hero"]');
    const last = view.querySelector('[data-offer="final"]');
    if (!bar || !first || !last) return;
    let above = false, reached = false;
    const mq = matchMedia('(max-width: 767px)');
    const upd = () => { bar.hidden = !(mq.matches && above && !reached); };
    const a = new IntersectionObserver(([e]) => { above = !e.isIntersecting && e.boundingClientRect.bottom < 0; upd(); });
    const b = new IntersectionObserver(([e]) => { reached = e.isIntersecting || e.boundingClientRect.top < 0; upd(); });
    a.observe(first); b.observe(last); io = [a, b];
  };
  addEventListener('hashchange', show);
  show();
}
</script>
</body>
</html>
`;

mkdirSync(join(root, 'preview'), { recursive: true });
writeFileSync(join(root, 'preview', 'previa.html'), out);
console.log(`preview/previa.html (${Math.round(out.length / 1024)} KB)`);
