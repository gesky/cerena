/* calendário de encontros */
(async () => {
  const { $, esc, dia, dias, quando, semana, horario, valores, wa, futuros, vagasTexto, mes } = CerenaUtil, alvo = $('#calendario');
  try { await CerenaConteudo.encontros(); } catch { alvo.innerHTML = `<div class="cal-vazio"><h2>Não deu para carregar</h2><p>Confira sua conexão e atualize a página.</p></div>`; return; }
  const fs = futuros(), CORES = ['palha', 'rosa', 'musgo', 'azul'], cor = new Map(fs.map((e, i) => [e.id, CORES[i % 4]]));
  if (!fs.length) alvo.innerHTML = `<div class="cal-vazio"><h2>O próximo encontro está sendo preparado</h2><p>Me chama no WhatsApp que eu aviso quando a data sair.</p><a class="botao" target="_blank" rel="noopener" href="${wa('Oi, Amanda! Quero saber quando sair o próximo encontro criativo.')}">Quero ser avisada</a></div>`;
  else {
    const meses = [...new Set(fs.flatMap(e => e.datas.map(d => d.slice(0, 7))))].sort();
    alvo.innerHTML = meses.map(k => { const [a, m] = k.split('-').map(Number), p = new Date(a, m - 1, 1), n = new Date(a, m, 0).getDate(), doMes = fs.filter(e => e.datas.some(d => d.startsWith(k)));
      const cel = Array.from({ length: n }, (_, i) => { const iso = `${k}-${String(i + 1).padStart(2, '0')}`, es = doMes.filter(e => e.datas.includes(iso)); return `<li${i ? '' : ` style="grid-column:${p.getDay() + 1}"`}>${es.length ? `<a class="c-${cor.get(es[0].id)}" href="#${k}-${esc(es[0].id)}" aria-label="${i + 1} de ${mes(p)}: ${esc(es.map(e => e.titulo).join(' e '))}">${i + 1}</a>` : i + 1}</li>`; }).join('');
      return `<section class="mes"><div class="folhinha"><h2>${mes(p)} <i>${a}</i></h2><div class="sem" aria-hidden="true">${['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'].map(s => `<span>${s}</span>`).join('')}</div><ol>${cel}</ol></div>
      <ul class="do-mes">${doMes.map(e => { const v = vagasTexto(e); return `<li id="${k}-${esc(e.id)}" class="c-${cor.get(e.id)}"><img src="${esc(e.foto)}" alt="" width="300" height="300" loading="lazy"><div><p class="cal-data">${quando(e)}</p><h3>${esc(e.titulo)}</h3><p>${semana(e) ? semana(e) + ', ' : ''}${horario(e)}<br>${esc(e.local)}</p><p>${valores(e).join(', ')}${v ? `<br><strong>${v}</strong>` : ''}</p><a class="botao" href="encontro.html?e=${encodeURIComponent(e.id)}">${v === 'Esgotado' ? 'Ver detalhes' : 'Ver e reservar'}</a></div></li>`; }).join('')}</ul></section>`; }).join('');
  }
  window.CerenaMovimento?.novos(alvo);
  CerenaConteudo.formularios().then(l => { const f = l.find(x => x.id === 'sugerir-oficina'); if (f) { $('#cal-ideia a').href = 'formulario.html?f=' + f.id; $('#cal-ideia').hidden = false; } }).catch(() => {});
})();
