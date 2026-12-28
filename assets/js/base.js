/* funções usadas em todas as páginas */
(() => {
  const C = window.CERENA, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const MES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  const SEM = ['domingo','segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado'];
  const dia = iso => { const [a, m, d] = iso.split('-').map(Number); return new Date(a, m - 1, d); };
  const hora = h => h.replace(':00', 'h').replace(':', 'h');
  const lista = v => v.length < 2 ? String(v[0]) : v.slice(0, -1).join(', ') + ' e ' + v[v.length - 1];
  const mesmo = (v, f) => v.every(x => f(x) === f(v[0]));
  const U = window.CerenaUtil = {
    $, $$, dia, hora, lista,
    esc: t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    mes: d => MES[d.getMonth()],
    dias: e => lista(e.datas.map(x => dia(x).getDate())),
    semana: e => { const d = e.datas.map(dia); if (!mesmo(d, x => x.getDay())) return ''; const s = SEM[d[0].getDay()]; return d.length > 1 ? s.split('-').map((p, i) => p === 'feira' ? 'feiras' : p + 's').join('-') : s; },
    meses: e => lista([...new Set(e.datas.map(x => MES[dia(x).getMonth()]))]),
    quando: e => { const d = e.datas.map(dia); return mesmo(d, x => x.getMonth()) ? `${lista(d.map(x => x.getDate()))} de ${MES[d[0].getMonth()]} de ${d[0].getFullYear()}` : `${lista(d.map(x => `${x.getDate()} de ${MES[x.getMonth()]}`))} de ${d[d.length - 1].getFullYear()}`; },
    horario: e => `das ${hora(e.inicio)} às ${hora(e.fim)}`,
    real: v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: v % 1 ? 2 : 0 }),
    valores: e => e.opcoes.map(o => `${U.real(o.preco)} ${o.nome.toLowerCase()}`),
    wa: t => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(t)}`,
    futuros: () => C.encontros.filter(e => { const f = dia(e.datas[0]); const [h, m] = e.inicio.split(':'); f.setHours(h, m); return f > new Date(); }).sort((a, b) => a.datas[0].localeCompare(b.datas[0])),
    esgotado: e => e.vagas !== null && e.vagas <= 0,
    vagasTexto: e => e.vagas === null || e.vagas === undefined ? 'Vagas limitadas' : e.vagas <= 0 ? 'Esgotado' : e.vagas === 1 ? 'Última vaga' : e.vagas <= 4 ? `Últimas ${e.vagas} vagas` : `${e.vagas} vagas`
  };
  $$('[data-wa]').forEach(a => { a.href = U.wa(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-insta]').forEach(a => { a.href = `https://www.instagram.com/${C.instagram}/`; a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-fone]').forEach(e => e.textContent = C.pix.chaveVisivel);
  const falta = { razao: 'nome completo ou razão social', documento: 'CPF ou CNPJ', endereco: 'endereço', email: 'e-mail' };
  $$('[data-empresa]').forEach(e => { const k = e.dataset.empresa, v = C.empresa[k]; if (v) e.textContent = v; else { e.textContent = `[preencher ${falta[k]}]`; e.className = 'falta'; } });
  $$('[data-ano]').forEach(e => e.textContent = Math.max(2027, new Date().getFullYear()));
  /* ---------- menu ---------- */
  if ($('.topo')) { const topo = $('.topo'), menu = $('.menu-botao'), painel = $('#painel');
  const rola = () => topo.classList.toggle('rolou', scrollY > 60); addEventListener('scroll', rola, { passive: true }); rola();
  const abre = v => { topo.classList.toggle('menu-aberto', v); menu.setAttribute('aria-expanded', v); $('span', menu).textContent = v ? 'Fechar' : 'Menu'; };
  menu.onclick = () => abre(!topo.classList.contains('menu-aberto'));
  document.addEventListener('click', e => { if (!topo.classList.contains('menu-aberto')) return; if (e.target.closest('.topo a') || !e.target.closest('.menu-botao, .painel')) abre(false); });
  topo.addEventListener('focusout', e => { if (e.relatedTarget && !topo.contains(e.relatedTarget)) abre(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && topo.classList.contains('menu-aberto')) { abre(false); menu.focus(); } });  }

  /* ---------- pop-up da política de cancelamento ---------- */
  if (!$('#politica')) return;
  const pol = $('#politica'), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fecha = () => { if (quieto) return pol.close(); pol.animate([{ opacity: 1 }, { opacity: 0, translate: '0 20px' }], { duration: 200, easing: 'ease-in' }).onfinish = () => pol.close(); };
  document.addEventListener('click', e => { if (e.target.closest('[data-politica]')) { e.preventDefault(); if (!pol.open) { pol.showModal(); $('.janela-texto', pol).scrollTop = 0; } } else if (e.target === pol || e.target.closest('[data-fecha]')) fecha(); });
  pol.addEventListener('cancel', e => { e.preventDefault(); fecha(); });
})();
