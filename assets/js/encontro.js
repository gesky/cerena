(async () => {
  const { $, $$, esc, quando, semana, horario, real, wa, futuros, esgotado, vagasTexto } = CerenaUtil;
  try { await CerenaConteudo.encontros(); } catch { $('#conteudo').innerHTML = `<section class="aviso"><h1>Não deu para carregar</h1><p>Confira sua conexão e atualize a página.</p><a class="botao" href="index.html#encontros">Voltar para o início</a></section>`; return; }
  const e = futuros().find(x => x.id === new URLSearchParams(location.search).get('e')), m = $('#conteudo');
  if (!e) { m.innerHTML = `<section class="aviso"><h1>Este encontro não está mais aberto</h1><p>Veja o que vem por aí ou fale com a Amanda.</p><a class="botao" href="index.html#encontros">Ver encontros</a></section>`; return; }
  document.title = `${e.titulo} | Cerena Arte`;
  const v = vagasTexto(e), cabe = o => e.vagas === null || o.pessoas <= e.vagas, ops = e.opcoes.map((o, i) => ({ ...o, i })).filter(cabe);
  m.innerHTML = `<a class="voltar" href="index.html#encontros">Voltar para os encontros</a>
  <article class="detalhe">
    <div class="detalhe-fotos"><img class="f1" src="${esc(e.foto)}" alt="Mesa de um encontro da Cerena, com tintas e peças sendo pintadas">${e.foto2 ? `<img class="f2" src="${esc(e.foto2)}" alt="Mãos pintando uma peça de cerâmica fria">` : ''}</div>
    <div class="detalhe-texto">
      <h1>${esc(e.titulo)}</h1>
      ${e.descricao.map(p => `<p>${esc(p)}</p>`).join('')}
      <dl class="ficha"><div><dt>Quando</dt><dd>${quando(e)}<br>${semana(e)}, ${horario(e)}</dd></div><div><dt>Onde</dt><dd>${esc(e.local)}<br>${esc(e.endereco)}</dd></div>${v ? `<div><dt>Vagas</dt><dd>${v}</dd></div>` : ''}<div><dt>Incluso</dt><dd><ul>${e.inclui.map(i => `<li>${esc(i)}</li>`).join('')}</ul></dd></div></dl>
      ${e.importante ? `<p class="importante"><strong>Importante:</strong> ${esc(e.importante)}</p>` : ''}
      ${!esgotado(e) && ops.length ? `<form class="caixa-reserva" action="reserva.html"><input type="hidden" name="e" value="${e.id}">
        <fieldset><legend>Como você vem?</legend><div class="opcoes">${ops.map((o, k) => `<label><input type="radio" name="o" value="${o.i}"${k ? '' : ' checked'}><span><b>${esc(o.nome)}</b><strong>${real(o.preco)}</strong><small>${o.pessoas === 1 ? 'para 1 pessoa' : `para ${o.pessoas} pessoas`}</small></span></label>`).join('')}</div></fieldset>
        <button class="botao" type="submit">Continuar reserva</button>
        <small>${e.datas.length > 1 ? `O valor já inclui os ${e.datas.length} encontros. ` : ''}O pagamento é por Pix e a vaga é confirmada pelo WhatsApp. Leia a <a href="#politica" data-politica>política de cancelamento</a>.</small></form>`
      : `<a class="botao" target="_blank" rel="noopener" href="${wa(`Oi, Amanda! Vi que "${e.titulo}" esgotou. Posso entrar na lista de espera?`)}">Entrar na lista de espera</a>`}
    </div></article>`;
  window.CerenaMovimento?.novos(m);
})();
