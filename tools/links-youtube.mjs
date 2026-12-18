#!/usr/bin/env node
// Gera os links de divulgação de um vídeo (descrição e comentário fixado).
//
//   npm run links -- --dominio=https://cursos.seudominio.com --video=v023 --destino=dem
//   npm run links -- --dominio=https://cursos.seudominio.com --video=v024 --destino=inicio
//   npm run links -- --dominio=https://cursos.seudominio.com --perfil --destino=inicio
//
// --destino aceita o código do curso (tem, dem, tpl), a rota (temperamentos…) ou "inicio".
// Fica fora da pasta pública; não é publicado.

import { courses } from '../src/data/courses.ts';

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, ...v] = a.replace(/^--/, '').split('=');
    return [k, v.length ? v.join('=') : true];
  }),
);

const fail = (msg) => {
  console.error(`Erro: ${msg}`);
  process.exit(1);
};

const dominio = String(args.dominio || '').replace(/\/+$/, '');
if (!/^https?:\/\/[^/\s]+$/.test(dominio)) fail('informe --dominio=https://seudominio.com (sem caminho).');

const destino = String(args.destino || '');
let path;
if (destino === 'inicio' || destino === '/') path = '/';
else {
  const c = courses.find((x) => x.code === destino || x.slug === destino.replace(/\//g, ''));
  if (!c) fail(`destino desconhecido "${destino}". Use: inicio, ${courses.map((x) => x.code).join(', ')}.`);
  path = `/${c.slug}/`;
}

const build = (params) => {
  const u = new URL(path, dominio + '/');
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  return u.toString();
};

if (args.perfil) {
  console.log('\nLink do perfil do canal (bio):');
  console.log(build({ utm_source: 'youtube', utm_medium: 'channel', utm_campaign: 'perfil', utm_content: 'bio' }));
  console.log('');
  process.exit(0);
}

const video = String(args.video || '');
if (!/^[A-Za-z0-9_-]{1,24}$/.test(video)) fail('informe --video com uma etiqueta curta (letras, números, - ou _), ex.: v023.');

const base = { utm_source: 'youtube', utm_medium: 'organic_video', utm_campaign: video };
console.log(`\nVídeo ${video} → ${path}\n`);
console.log('Descrição do vídeo:');
console.log(build({ ...base, utm_content: 'descripcion' }));
console.log('\nComentário fixado:');
console.log(build({ ...base, utm_content: 'comentario_fijado' }));
console.log('');
