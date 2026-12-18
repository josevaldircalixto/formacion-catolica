/**
 * Configuração central do site.
 * A marca, o autor e a integração de analytics ficam aqui, em um só lugar.
 * O domínio vem da variável de ambiente SITE_URL (ver astro.config.mjs e README).
 */

export const SITE = {
  /** Marca de trabalho — edite aqui e ela muda em todo o site. */
  brand: 'Formación Católica con José Valdir',
  /** Forma curta, usada no cabeçalho em telas estreitas. */
  brandShort: 'Formación Católica',
  author: 'José Valdir',
  lang: 'es',
  locale: 'es_ES',
  homeTitle: 'Cursos católicos de formación en español | José Valdir',
  homeDescription:
    'Tres cursos en español para profundizar en tu fe: los temperamentos y las virtudes, la demonología católica y la historia de los caballeros templarios.',
} as const;

/**
 * Analytics opcional — DESLIGADO por padrão.
 * Quando `enabled` for true, os eventos são enviados para window.dataLayer
 * (Google Tag Manager / GA4). Nenhum dado pessoal é enviado.
 * Eventos: course_view, select_course, checkout_click.
 * A venda aprovada é conferida na Hotmart; o site nunca dispara "purchase".
 */
export const ANALYTICS = {
  enabled: false,
  /** ID do contêiner GTM (ex.: "GTM-XXXXXXX"). Só é usado se enabled = true. */
  gtmId: '',
} as const;

/** Parâmetros de campanha que o site aceita e repassa. */
export const ALLOWED_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'] as const;
