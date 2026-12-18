/**
 * JavaScript mínimo, progressivo. Sem ele, todos os links continuam funcionando
 * com os destinos fixos escritos no HTML.
 */
import { readCampaign, hasCampaign, internalHref, checkoutHref } from './attribution';

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    __analyticsEnabled?: boolean;
  }
}

function track(event: string, params: Record<string, string>) {
  if (!window.__analyticsEnabled) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
}

const campaign = readCampaign(location.search);

// 1) Links internos: repassam somente as UTMs validadas.
if (hasCampaign(campaign)) {
  document.querySelectorAll<HTMLAnchorElement>('a[data-internal]').forEach((a) => {
    a.href = internalHref(a.dataset.internal!, campaign, location.origin);
  });
}

// 2) Links de pagamento: destino fixo + UTMs + sck.
document.querySelectorAll<HTMLAnchorElement>('a[data-checkout]').forEach((a) => {
  const code = a.dataset.course || '';
  a.href = checkoutHref(a.dataset.checkout!, campaign, code);
  a.addEventListener('click', () => {
    track('checkout_click', { course: code, position: a.dataset.position || '' });
  });
});

// 3) Seleção no catálogo.
document.querySelectorAll<HTMLAnchorElement>('a[data-select-course]').forEach((a) => {
  a.addEventListener('click', () => {
    track('select_course', { course: a.dataset.selectCourse || '', position: a.dataset.position || '' });
  });
});

// 4) Visualização de curso.
const page = document.body.dataset.course;
if (page) track('course_view', { course: page });

// 5) Barra inferior: aparece só quando o botão inicial já passou (acima da tela)
//    e o botão final ainda não entrou. O CSS a esconde em telas largas.
const bar = document.querySelector<HTMLElement>('[data-sticky-bar]');
const first = document.querySelector<HTMLElement>('[data-offer="hero"]');
const last = document.querySelector<HTMLElement>('[data-offer="final"]');

if (bar && first && last && 'IntersectionObserver' in window) {
  let firstAbove = false;
  let lastReached = false;
  const mq = window.matchMedia('(max-width: 767px)');

  const update = () => {
    const show = mq.matches && firstAbove && !lastReached;
    if (show === !bar.hidden) return;
    bar.hidden = !show;
    document.documentElement.style.setProperty('--bar-h', show ? `${bar.offsetHeight}px` : '0px');
  };

  new IntersectionObserver(([entry]) => {
    firstAbove = !entry.isIntersecting && entry.boundingClientRect.bottom < 0;
    update();
  }).observe(first);

  new IntersectionObserver(([entry]) => {
    lastReached = entry.isIntersecting || entry.boundingClientRect.top < 0;
    update();
  }).observe(last);

  mq.addEventListener('change', update);
}
