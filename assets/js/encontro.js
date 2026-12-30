(async () => {
  const { $, $$, esc, quando, semana, horario, real, wa, futuros, esgotado, vagasTexto } = CerenaUtil;
  try { await CerenaConteudo.encontros(); } catch { $('#conteudo').innerHTML = `<section class="aviso"><h1>Não deu para carregar</h1><p>Confira sua conexão e atualize a página.</p><a class="botao" href="index.html#encontros">Voltar para o início</a></section>`; return; }
  const e = futuros().find(x => x.id === new URLSearchParams(location.search).get('e')), m = $('#conteudo');
  const cab = (tag, a) => { const x = document.createElement(tag); Object.assign(x, a); document.head.append(x); return x; };
  if (!e) { cab('meta', { name: 'robots', content: 'noindex' }); m.innerHTML = `<section class="aviso"><h1>Este encontro não está mais aberto</h1><p>Veja o que vem por aí ou fale com a Amanda.</p><a class="botao" href="index.html#encontros">Ver encontros</a></section>`; return; }
  document.title = `${e.titulo} em Botucatu | Cerena Arte`;
  /* o que o Google lê sobre este encontro */
  const site = 'https://cerenaarte.com/', pag = `${site}encontro.html?e=${encodeURIComponent(e.id)}`, foto = f => /^https?:/.test(f) ? f : f && !f.startsWith('data:') ? site + f : site + 'assets/img/cerena-compartilhar.jpg';
  $('meta[name=description]').content = `${e.titulo}, ${quando(e)}, ${horario(e)}, em ${e.local}. ${e.chamada || ''}`.slice(0, 155).trim(); cab('link', { rel: 'canonical', href: pag });
  cab('script', { type: 'application/ld+json', textContent: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Event', name: e.titulo, description: e.descricao.join(' ') || e.chamada, image: [foto(e.foto)], url: pag, startDate: `${e.datas[0]}T${e.inicio}:00-03:00`, endDate: `${e.datas[e.datas.length - 1]}T${e.fim}:00-03:00`, eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', location: { '@type': 'Place', name: e.local, address: e.endereco || 'Botucatu, SP' }, organizer: { '@type': 'Organization', name: 'Cerena Arte', url: site }, offers: e.opcoes.map(o => ({ '@type': 'Offer', name: o.nome, price: o.preco, priceCurrency: 'BRL', url: pag, availability: `https://schema.org/${esgotado(e) ? 'SoldOut' : 'InStock'}` })) }) });
  const v = vagasTexto(e), cabe = o => e.vagas === null || o.pessoas <= e.vagas, ops = e.opcoes.map((o, i) => ({ ...o, i })).filter(cabe);
  const seta = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const galeria = e => { const fs = [e.foto, e.foto2, e.foto3].filter(Boolean), n = fs.length; return `<div class="gal" role="group" aria-roledescription="carrossel" aria-label="Fotos do encontro"><ul class="gal-trilho" tabindex="${n > 1 ? 0 : -1}">${fs.map((f, i) => `<li><img src="${esc(f)}" alt="Foto ${i + 1} de ${n}: ${esc(e.titulo)}" draggable="false"></li>`).join('')}</ul>${n > 1 ? `<div class="gal-pe"><button type="button" data-g="-1" aria-label="Foto anterior">${seta('M15 5 8 12l7 7')}</button><div>${fs.map((_, i) => `<button type="button" data-n="${i}" aria-label="Ver foto ${i + 1}"></button>`).join('')}</div><button type="button" data-g="1" aria-label="Próxima foto">${seta('m9 5 7 7-7 7')}</button></div>` : ''}</div>`; };
  m.innerHTML = `<a class="voltar" href="index.html#encontros">Voltar para os encontros</a>
  <article class="detalhe">
    <div class="detalhe-fotos">${galeria(e)}</div>
    <div class="detalhe-texto">
      <h1>${esc(e.titulo)}</h1>
      ${e.descricao.map(p => `<p>${esc(p)}</p>`).join('')}
      <dl class="ficha"><div><dt>Quando</dt><dd>${quando(e)}<br>${semana(e)}, ${horario(e)}</dd></div><div><dt>Onde</dt><dd>${esc(e.local)}<br>${esc(e.endereco)}</dd></div>${v ? `<div><dt>Vagas</dt><dd>${v === 'Vagas limitadas' ? 'Limitadas' : v}</dd></div>` : ''}<div><dt>Incluso</dt><dd><ul>${e.inclui.map(i => `<li>${esc(i)}</li>`).join('')}</ul></dd></div></dl>
      ${e.importante ? `<p class="importante"><strong>Importante:</strong> ${esc(e.importante)}</p>` : ''}
      ${!esgotado(e) && ops.length ? `<form class="caixa-reserva" action="reserva.html"><input type="hidden" name="e" value="${e.id}">
        <fieldset><legend>Como você vem?</legend><div class="opcoes">${ops.map((o, k) => `<label><input type="radio" name="o" value="${o.i}"${k ? '' : ' checked'}><span><b>${esc(o.nome)}</b><strong>${real(o.preco)}</strong><small>${o.pessoas === 1 ? 'para 1 pessoa' : `para ${o.pessoas} pessoas`}</small></span></label>`).join('')}</div></fieldset>
        <button class="botao" type="submit">Continuar reserva</button>
        <small>${e.datas.length > 1 ? `O valor já inclui os ${e.datas.length} encontros. ` : ''}O pagamento é por Pix e a vaga é confirmada pelo WhatsApp. Leia a <a href="#politica" data-politica>política de cancelamento</a>.</small></form>`
      : `<a class="botao" target="_blank" rel="noopener" href="${wa(`Oi, Amanda! Vi que "${e.titulo}" esgotou. Posso entrar na lista de espera?`)}">Entrar na lista de espera</a>`}
    </div></article>`;
  const tr = $('.gal-trilho', m), bs = $$('[data-n]', m), n = tr.children.length, qual = () => Math.round(tr.scrollLeft / tr.clientWidth), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches; let destino = null, quadro = 0;
  const solta = () => { cancelAnimationFrame(quadro); destino = null; tr.style.scrollSnapType = ''; };
  const vai = i => { cancelAnimationFrame(quadro); destino = (i + n) % n; const de = tr.scrollLeft, ate = destino * tr.clientWidth, t0 = performance.now(), T = calmo ? 1 : 520; tr.style.scrollSnapType = 'none'; const anda = t => { const k = Math.min(1, Math.max(0, (t - t0) / T)); tr.scrollLeft = de + (ate - de) * (1 - Math.pow(1 - k, 3)); if (k < 1) quadro = requestAnimationFrame(anda); else solta(); }; quadro = requestAnimationFrame(anda); };
  tr.addEventListener('pointerdown', solta); tr.addEventListener('wheel', solta, { passive: true });
  const marca = () => bs.forEach((b, i) => b.setAttribute('aria-current', i === qual())); marca(); tr.addEventListener('scroll', marca, { passive: true });
  $('.gal', m).addEventListener('click', x => { const b = x.target.closest('button'); if (b) vai(b.dataset.n !== undefined ? +b.dataset.n : (destino ?? qual()) + +b.dataset.g); });
  tr.addEventListener('keydown', x => { const d = { ArrowLeft: -1, ArrowRight: 1 }[x.key]; if (d && n > 1) { x.preventDefault(); vai((destino ?? qual()) + d); } });
  window.CerenaMovimento?.novos(m);
})();
