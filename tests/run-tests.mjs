// Testes de aceite: lógica de atribuição, HTML gerado e navegação real no Chrome (Playwright).
// Uso: npm run build && npm test
// Variáveis opcionais: CHROME_PATH (executável do Chrome/Chromium), TEST_PORT.

import { createServer } from 'node:http';
import { existsSync, readFileSync, mkdirSync, statSync } from 'node:fs';
import { join, dirname, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readCampaign, checkoutHref, internalHref, buildSck } from '../src/scripts/attribution.ts';
import { courses } from '../src/data/courses.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const shots = join(root, 'tests', 'screenshots');
mkdirSync(shots, { recursive: true });

let passed = 0;
const failures = [];
const check = (name, cond, extra = '') => {
  if (cond) passed++;
  else failures.push(`${name}${extra ? ` — ${extra}` : ''}`);
};

const byCode = Object.fromEntries(courses.map((c) => [c.code, c]));
const DEM = byCode.dem.checkoutUrl;

// ---------------------------------------------------------------- 1. Atribuição (unidade)
{
  const c0 = readCampaign('');
  check('sem campanha: link de pagamento intacto', checkoutHref(DEM, c0, 'dem') === DEM);

  const c1 = readCampaign('?utm_source=youtube&utm_medium=organic_video&utm_campaign=v023&utm_content=comentario_fijado');
  const expected =
    'https://pay.hotmart.com/J100323225F?off=5dsn2n73&utm_source=youtube&utm_medium=organic_video&utm_campaign=v023&utm_content=comentario_fijado&sck=yt_v023_fix_dem';
  check('exemplo do briefing (v023, comentário fixado)', checkoutHref(DEM, c1, 'dem') === expected, checkoutHref(DEM, c1, 'dem'));

  const c2 = readCampaign('?utm_source=youtube&utm_medium=organic_video&utm_campaign=v023&utm_content=descripcion');
  check('sck descrição', buildSck(c2, 'tem') === 'yt_v023_desc_tem');

  const c3 = readCampaign('?off=HACK&bid=123&_gl=abc&sck=evil&utm_source=youtube&utm_medium=organic_video&utm_campaign=v023&utm_content=descripcion');
  const h3 = new URL(checkoutHref(DEM, c3, 'dem'));
  check('off da URL de entrada é ignorado', h3.searchParams.get('off') === '5dsn2n73' && h3.searchParams.getAll('off').length === 1);
  check('bid/_gl não são repassados', !h3.searchParams.has('bid') && !h3.searchParams.has('_gl'));
  check('sck da entrada não é aceito', h3.searchParams.get('sck') === 'yt_v023_desc_dem');

  const c4 = readCampaign('?utm_source=youtube&utm_campaign=%3Cscript%3E&utm_medium=organic_video&utm_content=descripcion');
  check('valor inválido descartado', !c4.utm_campaign && buildSck(c4, 'dem') === '');

  const c5 = readCampaign('?utm_source=youtube&utm_medium=channel&utm_campaign=perfil&utm_content=bio');
  check('perfil → yt_perfil_bio_CURSO', buildSck(c5, 'tpl') === 'yt_perfil_bio_tpl');

  const c6 = readCampaign('?utm_source=newsletter&utm_medium=email&utm_campaign=dic');
  check('campanha não-YouTube sem sck', !new URL(checkoutHref(DEM, c6, 'dem')).searchParams.has('sck'));

  check(
    'link interno preserva âncora e só UTMs',
    internalHref('/#cursos', c1, 'https://x.test') === '/?utm_source=youtube&utm_medium=organic_video&utm_campaign=v023&utm_content=comentario_fijado#cursos',
  );
  check('link sem query (temperamentos) recebe UTMs', checkoutHref(byCode.tem.checkoutUrl, c2, 'tem').startsWith('https://pay.hotmart.com/F102202289Y?utm_source=youtube'));
}

// ---------------------------------------------------------------- 2. HTML gerado
const routes = ['/', ...courses.map((c) => `/${c.slug}/`)];
const htmlOf = (r) => readFileSync(join(dist, r === '/' ? 'index.html' : `${r.slice(1)}index.html`), 'utf8');
{
  check('build existe', existsSync(join(dist, 'index.html')));
  const titles = new Set();
  const descs = new Set();
  const prodIndexable = /<meta name="robots" content="index/.test(htmlOf('/'));
  for (const r of routes) {
    const html = htmlOf(r);
    check(`${r}: lang="es"`, /<html lang="es"/.test(html));
    check(`${r}: um único h1`, (html.match(/<h1[\s>]/g) || []).length === 1);
    titles.add(html.match(/<title>(.*?)<\/title>/)?.[1]);
    descs.add(html.match(/<meta name="description" content="(.*?)"/)?.[1]);
    const ld = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    check(`${r}: JSON-LD válido`, ld.length >= 1);
    if (r === '/') check('home: ItemList', ld.some((d) => d['@type'] === 'ItemList' && d.itemListElement.length === courses.length));
    else {
      const course = ld.find((d) => d['@type'] === 'Course');
      check(`${r}: Course com provider Person José Valdir`, course?.provider?.['@type'] === 'Person' && course.provider.name === 'José Valdir');
      check(`${r}: BreadcrumbList`, ld.some((d) => d['@type'] === 'BreadcrumbList'));
      check(`${r}: sem preço/avaliação no JSON-LD`, !/aggregateRating|"price"|"offers"/.test(JSON.stringify(ld)));
      check(`${r}: "Suscripción anual" visível`, html.includes('Suscripción anual'));
      check(`${r}: aviso de preço/renovação`, html.includes('Consulta el precio, la moneda y las condiciones de renovación en Hotmart antes de confirmar.'));
    }
    if (!prodIndexable) {
      check(`${r}: prévia com noindex`, /<meta name="robots" content="noindex/.test(html));
      check(`${r}: prévia sem canonical`, !/rel="canonical"/.test(html));
    } else {
      const can = html.match(/<link rel="canonical" href="(.*?)"/)?.[1] || '';
      check(`${r}: canonical absoluto sem parâmetros`, /^https:\/\//.test(can) && !can.includes('?'));
    }
    check(`${r}: sem bid/_gl`, !/[?&](bid|_gl)=/.test(html));
  }
  check('titles exclusivos', titles.size === routes.length);
  check('descriptions exclusivas', descs.size === routes.length);
  check('robots.txt existe', existsSync(join(dist, 'robots.txt')));
  check('sitemap.xml existe', existsSync(join(dist, 'sitemap.xml')));
  check('404 existe', existsSync(join(dist, '404.html')));
  for (const c of courses) {
    const html = htmlOf(`/${c.slug}/`);
    const hrefs = [...html.matchAll(/href="(https:\/\/pay\.hotmart\.com[^"]*)"/g)].map((m) => m[1].replace(/&amp;/g, '&'));
    check(`${c.slug}: 3 CTAs (topo, barra, final) com destino fixo`, hrefs.length === 3 && hrefs.every((h) => h === c.checkoutUrl), hrefs.join(' | '));
  }
  const home = htmlOf('/');
  check('catálogo não leva direto ao pagamento', !home.includes('pay.hotmart.com'));
}

// ---------------------------------------------------------------- 3. Navegador
const { chromium } = await import('playwright');
const port = Number(process.env.TEST_PORT || 4329);
const base = `http://localhost:${port}`;
// Servidor estático mínimo sobre dist/ (mesmo comportamento de uma hospedagem estática).
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain' };
const server = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, base).pathname);
  if (p.endsWith('/')) p += 'index.html';
  const file = join(dist, normalize(p).replace(/^([/\\])+/, ''));
  if (file.startsWith(dist) && existsSync(file) && statSync(file).isFile()) {
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
    return res.end(readFileSync(file));
  }
  if (!p.endsWith('index.html') && existsSync(join(dist, p.slice(1), 'index.html'))) {
    res.writeHead(301, { Location: p + '/' });
    return res.end();
  }
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(readFileSync(join(dist, '404.html')));
});
await new Promise((r) => server.listen(port, 'localhost', r));

const launch = { headless: true };
const chromePath = process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => existsSync(p));
if (chromePath) launch.executablePath = chromePath;
const browser = await chromium.launch(launch);

try {
  // 3a. Abertura direta, recarga e ausência de rolagem horizontal em 4 larguras.
  for (const width of [360, 390, 768, 1440]) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    for (const r of routes) {
      const resp = await page.goto(base + r);
      check(`${width}px ${r}: abre direto (200)`, resp.status() === 200);
      const reload = await page.reload();
      check(`${width}px ${r}: recarrega`, reload.status() === 200);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      check(`${width}px ${r}: sem rolagem horizontal`, overflow <= 0, `excesso ${overflow}px`);
      const small = await page.evaluate(() => {
        const bad = [];
        document.querySelectorAll('a, button, summary').forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.width && r.height && getComputedStyle(el).position !== 'absolute' && el.offsetParent !== null && r.height < 44) bad.push(el.textContent.trim().slice(0, 30) + ` (${Math.round(r.height)}px)`);
        });
        return bad;
      });
      check(`${width}px ${r}: alvos de toque ≥ 44px`, small.length === 0, small.join('; '));
      if (width <= 390) {
        const fs = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('main p:not(.eyebrow):not(.kicker)')).fontSize));
        check(`${width}px ${r}: corpo ≥ 17px`, fs >= 17, `${fs}px`);
        const tiny = await page.evaluate(() =>
          [...document.querySelectorAll('main p:not(.eyebrow):not(.kicker), main li, summary, .site-footer p, .site-footer a')]
            .filter((el) => el.offsetParent !== null && parseFloat(getComputedStyle(el).fontSize) < 16.9)
            .map((el) => el.textContent.trim().slice(0, 25)),
        );
        check(`${width}px ${r}: textos de leitura ≥ 17px`, tiny.length === 0, tiny.join('; '));
      }
      if (width === 390 || width === 1440) {
        const name = r === '/' ? 'inicio' : r.replace(/\//g, '');
        await page.screenshot({ path: join(shots, `${name}-${width}.png`), fullPage: true });
      }
    }
    if (width === 390) {
      await page.goto(base + '/');
      const top = await page.evaluate(() => document.querySelector('.cards li').getBoundingClientRect().top);
      check('390×844: primeiro curso começa na tela inicial', top < 844, `top=${Math.round(top)}`);
      for (const c of courses) {
        await page.goto(`${base}/${c.slug}/`);
        const pos = await page.evaluate(() => ({
          h1: document.querySelector('h1').getBoundingClientRect().top,
          cta: document.querySelector('[data-offer="hero"] .btn').getBoundingClientRect().bottom,
          img: document.querySelector('.c-hero-media img').getBoundingClientRect().top,
        }));
        check(`390px ${c.slug}: título e ação antes da imagem`, pos.h1 < pos.cta && pos.cta < pos.img);
      }
    }
    await ctx.close();
  }

  // 3b. Destinos dos CTAs com e sem UTMs, tentativa de trocar o off, catálogo → curso, voltar.
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const ctaHrefs = () => page.$$eval('a[data-checkout]', (as) => as.map((a) => a.href));

  await page.goto(`${base}/demonologia-catolica/`);
  check('sem UTM: CTAs sem parâmetros extras', (await ctaHrefs()).every((h) => h === DEM));

  const q = '?utm_source=youtube&utm_medium=organic_video&utm_campaign=v023&utm_content=comentario_fijado&off=HACK&bid=9';
  await page.goto(`${base}/demonologia-catolica/${q}`);
  const expected =
    'https://pay.hotmart.com/J100323225F?off=5dsn2n73&utm_source=youtube&utm_medium=organic_video&utm_campaign=v023&utm_content=comentario_fijado&sck=yt_v023_fix_dem';
  check('com UTM + off forjado: todos os CTAs corretos', (await ctaHrefs()).every((h) => h === expected), (await ctaHrefs())[0]);

  await page.goto(`${base}/${q.replace('demonologia', '')}`);
  await page.click('a[data-select-course="tpl"]');
  await page.waitForURL(/caballeros-templarios/);
  const u = new URL(page.url());
  check('catálogo → curso preserva só as 4 UTMs', [...u.searchParams.keys()].join(',') === 'utm_source,utm_medium,utm_campaign,utm_content');
  check('catálogo → curso: sck do curso de destino', (await ctaHrefs()).every((h) => h.endsWith('&sck=yt_v023_fix_tpl') && h.includes('off=tym50f6f')));
  await page.click('.others a[href*="temperamentos"]');
  await page.waitForURL(/temperamentos/);
  check('entre cursos preserva UTMs', new URL(page.url()).searchParams.get('utm_campaign') === 'v023');
  check('temperamentos: sck correto', (await ctaHrefs())[0].endsWith('sck=yt_v023_fix_tem'));
  await page.goBack();
  await page.waitForURL(/caballeros-templarios/);
  check('botão voltar do navegador funciona', page.url().includes('/caballeros-templarios/'));

  // Barra inferior
  await page.goto(`${base}/temperamentos/`);
  const barHidden = () => page.$eval('[data-sticky-bar]', (b) => b.hidden);
  check('barra oculta no topo', await barHidden());
  await page.evaluate(() => window.scrollTo({ top: document.querySelector('#reflexion').offsetTop, behavior: 'instant' }));
  await page.waitForTimeout(300);
  check('barra visível depois do botão inicial', !(await barHidden()));
  const overlap = await page.evaluate(() => {
    const bar = document.querySelector('[data-sticky-bar]').getBoundingClientRect();
    return document.body.scrollHeight - innerHeight > 0 && bar.top >= innerHeight - bar.height - 1;
  });
  check('barra fixa no rodapé da tela', overlap);
  await page.evaluate(() => document.querySelector('[data-offer="final"]').scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForTimeout(300);
  check('barra some quando o botão final aparece', await barHidden());
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await page.waitForTimeout(300);
  check('barra não cobre o rodapé', await barHidden());

  // FAQ
  await page.goto(`${base}/demonologia-catolica/`);
  const first = page.locator('.faq details').first();
  await first.locator('summary').click();
  check('FAQ abre', await first.evaluate((d) => d.open));
  check('FAQ responde "No" sobre exorcismos', (await first.textContent()).includes('No.'));

  // Teclado: primeiro Tab mostra o link de pular
  await page.goto(`${base}/demonologia-catolica/`);
  await page.keyboard.press('Tab');
  const skip = await page.evaluate(() => document.activeElement.className);
  check('teclado: primeiro foco no "Saltar al contenido"', skip.includes('skip-link'));

  // 404
  const r404 = await page.goto(`${base}/no-existe/`);
  check('404 responde com volta ao catálogo', r404.status() === 404 && (await page.locator('a[href="/#cursos"]').count()) > 0);
  await ctx.close();

  // 3c. Sem JavaScript
  const noJs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const p2 = await noJs.newPage();
  await p2.goto(`${base}/caballeros-templarios/${q.replace('?', '?x=1&')}`);
  const hrefsNoJs = await p2.$$eval('a[data-checkout]', (as) => as.map((a) => a.href));
  check('sem JS: CTAs com destino fixo funcional', hrefsNoJs.every((h) => h === byCode.tpl.checkoutUrl));
  check('sem JS: barra inferior não aparece', await p2.$eval('[data-sticky-bar]', (b) => getComputedStyle(b).display === 'none'));
  await p2.locator('#temario details summary').first().click();
  check('sem JS: temário abre', await p2.locator('#temario details').first().evaluate((d) => d.open));
  await noJs.close();

  // 3d. Movimento reduzido
  const rm = await browser.newContext({ reducedMotion: 'reduce' });
  const p3 = await rm.newPage();
  await p3.goto(base + '/');
  check('prefers-reduced-motion: rolagem sem animação', (await p3.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)) === 'auto');
  await rm.close();
} finally {
  await browser.close();
  server.close();
}

// ---------------------------------------------------------------- 4. Contraste (pares usados)
{
  const lum = (hex) => {
    const [r, g, b] = hex.match(/\w\w/g).map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
    return (x + 0.05) / (y + 0.05);
  };
  const pairs = [
    ['títulos', '14283b', 'f8f5ef'], ['corpo', '26323f', 'f8f5ef'], ['texto secundário', '4f5a66', 'f8f5ef'],
    ['texto secundário em areia', '4f5a66', 'efe8dc'], ['botão', 'ffffff', '792a34'], ['link vinho', '792a34', 'f8f5ef'],
    ['numeração dourada', '75572a', 'f8f5ef'], ['numeração em papel', '75572a', 'fffdf9'],
  ];
  for (const [n, a, b] of pairs) check(`contraste AA: ${n}`, ratio(a, b) >= 4.5, ratio(a, b).toFixed(2));
}

console.log(`\n${passed} verificações passaram.`);
if (failures.length) {
  console.log(`${failures.length} falharam:\n- ` + failures.join('\n- '));
  process.exit(1);
}
console.log('Tudo certo. Capturas de tela em tests/screenshots/.');
