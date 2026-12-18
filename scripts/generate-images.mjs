// Rotina local de geração das imagens originais com a API de imagens da OpenAI (SDK oficial).
//
// Uso:
//   npm run images -- --confirmar                 gera só as imagens que ainda não existem (máx. 4)
//   npm run images -- --confirmar --regenerar=templarios   gera de novo um item específico
//   npm run images                                mostra o que seria gerado, sem chamar a API
//
// Variáveis privadas (arquivo .env, nunca versionado):
//   OPENAI_API_KEY   chave da API
//   IMAGE_MODEL      modelo de imagem (ex.: o modelo GPT Image vigente na sua conta)
//   IMAGE_SIZE       opcional, padrão 1536x1024
//   IMAGE_QUALITY    opcional, padrão medium
//
// A chave nunca é impressa. Esta rotina não roda no build nem nas visitas.

import 'dotenv/config';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { IMAGES, STYLE } from './image-prompts.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ORIGINALS = join(root, 'images', 'originals');
const MAX_PER_RUN = 4;

const args = process.argv.slice(2);
const confirmed = args.includes('--confirmar');
const regenArg = args.find((a) => a.startsWith('--regenerar='));
const regenId = regenArg ? regenArg.split('=')[1] : null;

if (regenId && !IMAGES.some((i) => i.id === regenId)) {
  console.error(`Item desconhecido: ${regenId}. Opções: ${IMAGES.map((i) => i.id).join(', ')}`);
  process.exit(1);
}

mkdirSync(ORIGINALS, { recursive: true });

const queue = IMAGES.filter((img) =>
  regenId ? img.id === regenId : !existsSync(join(ORIGINALS, `${img.id}.png`)),
).slice(0, MAX_PER_RUN);

if (queue.length === 0) {
  console.log('Nada a gerar: as quatro imagens originais já existem. Use --regenerar=<id> para refazer uma.');
  process.exit(0);
}

console.log(`Itens a gerar: ${queue.map((q) => q.id).join(', ')}`);

const key = process.env.OPENAI_API_KEY;
const model = process.env.IMAGE_MODEL;
if (!key || !model) {
  console.log(
    'OPENAI_API_KEY ou IMAGE_MODEL ausentes. Nenhuma chamada foi feita.\n' +
      'O site continua usando as composições SVG provisórias. Preencha o .env (veja .env.example) para gerar.',
  );
  process.exit(0);
}
if (!confirmed) {
  console.log(
    `Chamadas à API são pagas. Nada foi gerado.\nPara autorizar, rode: npm run images -- --confirmar${regenId ? ` --regenerar=${regenId}` : ''}`,
  );
  process.exit(0);
}

const { default: OpenAI } = await import('openai');
const client = new OpenAI({ apiKey: key });
const size = process.env.IMAGE_SIZE || '1536x1024';
const quality = process.env.IMAGE_QUALITY || 'medium';

let failures = 0;
for (const item of queue) {
  const prompt = `${STYLE}\n\nScene: ${item.scene}`;
  try {
    console.log(`Gerando "${item.id}" com ${model} (${size}, ${quality})…`);
    const res = await client.images.generate({ model, prompt, size, quality, n: 1 });
    const b64 = res.data?.[0]?.b64_json;
    if (!b64) throw new Error('A resposta não trouxe a imagem em base64.');
    writeFileSync(join(ORIGINALS, `${item.id}.png`), Buffer.from(b64, 'base64'));
    console.log(`  ok → images/originals/${item.id}.png`);
  } catch (err) {
    failures++;
    // Mostra só a mensagem do erro (nunca cabeçalhos ou a chave).
    console.error(`  falhou "${item.id}": ${err?.status ?? ''} ${err?.message ?? err}`);
  }
}

console.log('Atualizando derivados…');
execFileSync(process.execPath, [join(root, 'scripts', 'derive-images.mjs')], { stdio: 'inherit' });
process.exit(failures ? 1 : 0);
