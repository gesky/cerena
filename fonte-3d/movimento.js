import Lenis from 'lenis';
/* CERENA: rolagem suave e animações de entrada. Tudo respeita "reduzir movimento" do aparelho. */
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const SUAVE = 'cubic-bezier(.22,1,.36,1)';

/* ---------- rolagem ---------- */
let lenis = null, novos = () => {};
if (!calmo) {
  document.documentElement.style.scrollBehavior = 'auto';
  lenis = new Lenis({ lerp: .11, autoRaf: true });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]:not(.pula)'); if (!a || e.defaultPrevented || a.hash.length < 2 || e.metaKey || e.ctrlKey) return;
    const alvo = document.getElementById(a.hash.slice(1)); if (!alvo) return;
    e.preventDefault(); history.pushState(null, '', a.hash);
    const topo = alvo.dataset.ancora === '0' ? 110 : parseFloat(getComputedStyle(alvo).paddingTop) || 0;
    lenis.scrollTo(alvo.id === 'conteudo' ? 0 : alvo, { offset: alvo.id === 'conteudo' ? 0 : alvo.dataset.ancora === '0' ? 74 : Math.min(0, topo - 110), force: true, duration: 1.3, easing: t => 1 - Math.pow(1 - t, 4) });
    alvo.setAttribute('tabindex', '-1'); alvo.focus({ preventScroll: true });
  });
  $$('dialog').forEach(d => new MutationObserver(() => d.open ? lenis.stop() : lenis.start()).observe(d, { attributes: true, attributeFilter: ['open'] }));
}

/* ---------- entradas ao rolar ---------- */
if (!calmo && 'IntersectionObserver' in window) {
  /* títulos: cada palavra sobe de trás de uma linha */
  $$('main h2:not(.curto h2):not(#resumo h2)').filter(h => !h.closest('.legal')).forEach(h => {
    const ps = h.textContent.trim().split(/\s+/); h.textContent = '';
    ps.forEach((p, i) => { const f = document.createElement('span'), d = document.createElement('span'); f.className = 'palavra'; d.textContent = p; d.style.transitionDelay = i * 55 + 'ms'; f.append(d); h.append(f, i < ps.length - 1 ? ' ' : ''); });
    h.classList.add('por-palavra');
  });
  const grupos = [['.cabeca p, .intro, .sobre p, .fim', 'sobe'], ['.etiqueta', 'etq'], ['.mais-encontros li, .rodape .miolo > div', 'sobe'], ['.retrato', 'broto'], ['#mural-grade li', 'broto'], ['.ficha > div, .importante, .caixa-reserva', 'sobe'], ['.legal > h2', 'sobe']];
  const itens = $$('.por-palavra, .varal, .clube > .rabisco');
  const registra = raiz => grupos.forEach(([s, c]) => $$(s, raiz).forEach(e => { if (!e.dataset.rv) { e.dataset.rv = 1; e.classList.add('entra', c); itens.push(e); io.observe(e); } }));
  const io = new IntersectionObserver(es => {
    const vis = es.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left);
    vis.forEach((e, i) => { const t = e.target; io.unobserve(t); t.style.setProperty('--d', Math.min(i, 8) * 75 + 'ms'); t.classList.add('visto');
      if (t.classList.contains('entra')) setTimeout(() => { t.classList.remove('entra', 'sobe', 'broto', 'etq', 'visto'); t.style.removeProperty('--d'); }, 1900); });
  }, { rootMargin: '0px 0px -9% 0px', threshold: .08 });
  itens.forEach(e => io.observe(e)); registra(document); novos = registra;
}
window.CerenaMovimento = { lenis, calmo, novos: r => novos(r) };
