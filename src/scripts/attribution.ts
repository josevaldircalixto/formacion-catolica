/**
 * Lógica pura de atribuição (sem DOM), usada no navegador e nos testes.
 * - Só os quatro parâmetros utm_* permitidos são lidos e repassados.
 * - Valores precisam ser curtos e alfanuméricos (hífen e sublinhado permitidos).
 * - Destinos, códigos `off` e quaisquer outros dados da URL de entrada são ignorados.
 * - Nada é gravado em cookies ou armazenamento local.
 */

export const PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'] as const;
export type Param = (typeof PARAMS)[number];
export type Campaign = Partial<Record<Param, string>>;

const VALUE = /^[A-Za-z0-9_-]{1,40}$/;

/** Posição do link no YouTube → abreviação usada no sck. */
const POSITION: Record<string, string> = {
  descripcion: 'desc',
  comentario_fijado: 'fix',
};

export function readCampaign(search: string): Campaign {
  const input = new URLSearchParams(search);
  const out: Campaign = {};
  for (const key of PARAMS) {
    const value = input.get(key);
    if (value && VALUE.test(value)) out[key] = value;
  }
  return out;
}

/** sck compacto para campanhas identificadas do YouTube; vazio nos demais casos. */
export function buildSck(c: Campaign, courseCode: string): string {
  if (c.utm_source !== 'youtube' || !/^[a-z0-9]{2,6}$/.test(courseCode)) return '';
  if (c.utm_medium === 'organic_video' && c.utm_campaign && c.utm_content && POSITION[c.utm_content]) {
    return `yt_${c.utm_campaign}_${POSITION[c.utm_content]}_${courseCode}`;
  }
  if (c.utm_medium === 'channel' && c.utm_campaign === 'perfil' && c.utm_content === 'bio') {
    return `yt_perfil_bio_${courseCode}`;
  }
  return '';
}

/** Link interno (catálogo ↔ cursos) com as UTMs validadas. Mantém a âncora do destino. */
export function internalHref(path: string, c: Campaign, origin: string): string {
  const url = new URL(path, origin);
  for (const key of PARAMS) {
    const v = c[key];
    if (v) url.searchParams.set(key, v);
  }
  // Devolve caminho relativo ao próprio site.
  return url.pathname + url.search + url.hash;
}

/**
 * Link de pagamento: parte SEMPRE do destino fixo do curso (preserva o `off` original)
 * e acrescenta as UTMs validadas e, quando houver, o sck.
 */
export function checkoutHref(fixedUrl: string, c: Campaign, courseCode: string): string {
  const url = new URL(fixedUrl);
  for (const key of PARAMS) {
    const v = c[key];
    if (v) url.searchParams.set(key, v);
  }
  const sck = buildSck(c, courseCode);
  if (sck) url.searchParams.set('sck', sck);
  return url.toString();
}

export function hasCampaign(c: Campaign): boolean {
  return PARAMS.some((k) => Boolean(c[k]));
}
