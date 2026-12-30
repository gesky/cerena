/* INSCRITOS: quem reservou cada encontro. O site grava a inscrição como "pendente" e só a Amanda confirma.
   Confirmar grava tudo junto: a inscrição, a vaga do encontro e a entrada na aba Custos. */
(() => {
  const P = Painel, { $, $$, esc } = P; let todas = [], enc = null, filtro = '', atual = null, prontas = false;
  const SIT = { pendente: 'Aguardando pagamento', confirmada: 'Confirmada', cancelada: 'Cancelada' }, n = (q, um, mais) => `${q} ${q === 1 ? um : mais}`;
  const real = v => P.dinheiro.real(v || 0).replace(/,00$/, ''), hoje = () => new Date().toLocaleDateString('sv'), hora = h => h.replace(/^0/, '').replace(':00', 'h').replace(':', 'h');
  const ms = v => typeof v === 'number' ? v : v?.toMillis?.() ?? Date.parse(v) ?? 0, quando = v => { const d = new Date(ms(v) || Date.now()); return `${P.curta(d.toLocaleDateString('sv'))}, ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`; };
  const o = id => (P.encontros || []).find(e => e.id === id), lista = v => v.length < 2 ? v.join('') : v.slice(0, -1).join(', ') + ' e ' + v[v.length - 1], datas = e => lista(e.datas.map(P.curta));
  /* quem voltou e corrigiu os dados gera uma inscrição nova, que substitui a anterior */
  const de = id => { const l = todas.filter(x => x.encontro === id), troca = new Set(l.map(x => x.substitui).filter(Boolean)); return l.filter(x => !(x.status === 'pendente' && troca.has(x.id))).sort((a, b) => ms(b.criado) - ms(a.criado)); };
  const soma = l => l.reduce((s, x) => s + (x.pessoas || 1), 0), por = (l, s) => l.filter(x => x.status === s);
  const fone = x => { const d = String(x.fone || '').replace(/\D/g, ''); return d.length === 10 || d.length === 11 ? '55' + d : d; };
  const zap = x => { const e = o(x.encontro), p = String(x.nome).split(' ')[0], q = e ? `${datas(e)}, das ${hora(e.inicio)} às ${hora(e.fim)}, no ${e.local}` : ''; const t = x.status === 'confirmada' ? `Oi, ${p}! Seu pagamento foi confirmado e ${x.pessoas > 1 ? 'as vagas de vocês estão garantidas' : 'sua vaga está garantida'} em ${e?.titulo || 'nosso encontro'}: ${q}. Te espero lá!` : x.status === 'pendente' ? `Oi, ${p}! Aqui é a Amanda, da Cerena Arte. Recebi sua reserva para ${e?.titulo || 'nosso encontro'} e falta só o comprovante do Pix (${real(x.valor)}) para confirmar. Posso te ajudar com alguma coisa?` : `Oi, ${p}! Aqui é a Amanda, da Cerena Arte.`; return `https://wa.me/${fone(x)}?text=${encodeURIComponent(t)}`; };
  P.inscritos = { de: id => { const l = de(id); return { ok: soma(por(l, 'confirmada')), espera: por(l, 'pendente').length, total: l.filter(x => x.status !== 'cancelada').length, ids: todas.filter(x => x.encontro === id).map(x => x.id) }; } };

  const selo = () => { const q = (P.encontros || []).filter(e => e.status !== 'arquivado' && e.datas[e.datas.length - 1] >= hoje()).reduce((s, e) => s + por(de(e.id), 'pendente').length, 0); $$('.selo-ins').forEach(s => { s.textContent = q > 99 ? '99+' : q; s.hidden = !q; }); };
  const pinta = () => {
    selo(); if (!enc) return; const e = o(enc); if (!e) return volta(); const l = de(enc), c = por(l, 'confirmada'), p = por(l, 'pendente'), x = por(l, 'cancelada'), rec = c.reduce((s, i) => s + (i.valor || 0), 0);
    $('#in-titulo').textContent = e.titulo; $('#in-quando').textContent = `${datas(e)}, ${hora(e.inicio)} às ${hora(e.fim)}, ${e.local}`;
    $('#in-resumo').innerHTML = [['Pessoas confirmadas', soma(c)], ['Aguardando pagamento', soma(p)], ['Vagas restantes', typeof e.vagas === 'number' ? e.vagas : 'Sem controle'], ['Recebido', real(rec)]].map(([a, b], i) => `<div class="${i ? '' : 'mais-l'}"><span>${a}</span><b${typeof b === 'string' && !/^R/.test(b) ? ' class="txt"' : ''}>${b}</b></div>`).join('');
    $('#in-filtros').innerHTML = [['', 'Todos', l.length - x.length], ['pendente', 'Aguardando', p.length], ['confirmada', 'Confirmados', c.length], ['cancelada', 'Cancelados', x.length]].map(([k, t, q]) => `<button type="button" data-f="${k}" aria-pressed="${k === filtro}">${t}${q ? ` <b>${q}</b>` : ''}</button>`).join('');
    const v = l.filter(i => filtro ? i.status === filtro : i.status !== 'cancelada').sort((a, b) => (a.status === 'pendente' ? 0 : 1) - (b.status === 'pendente' ? 0 : 1));
    $('#in-lista').innerHTML = v.map(i => `<li class="ins ${i.status}" data-id="${esc(i.id)}"><button type="button" class="ins-abre"><span class="sit ${i.status === 'confirmada' ? 'publicado' : ''}">${SIT[i.status]}</span><strong>${esc(i.nome)}${i.dupla ? ` <small>com ${esc(i.dupla)}</small>` : ''}</strong><small>${esc(i.opcao)}, ${real(i.valor)}. ${i.origem === 'site' ? 'Pelo site' : 'Adicionada por você'}, ${quando(i.criado)}</small></button><div>${i.status === 'pendente' ? '<button type="button" class="bt" data-a="confirmar">Confirmar pagamento</button>' : ''}${fone(i) ? `<a class="bt leve" target="_blank" rel="noopener" href="${esc(zap(i))}">WhatsApp</a>` : ''}</div></li>`).join('') || `<li class="vazio">${!prontas ? 'Carregando' : l.length ? 'Ninguém com esse filtro.' : 'Ninguém se inscreveu ainda. As reservas feitas no site aparecem aqui na hora. Quem reservou por fora, você coloca em Adicionar inscrito.'}</li>`;
    $('#in-baixar').hidden = $('#in-copiar').hidden = !l.length; if ($('#in-ver').open && atual) { const a = todas.find(i => i.id === atual); a ? ver(a, true) : $('#in-ver').close(); }
  };
  P.pintaInscritos = pinta;
  const volta = () => { enc = null; $('#in-tela').hidden = true; $('#en-tela').hidden = false; };
  P.abreInscritos = id => { enc = id; filtro = ''; location.hash = 'encontros'; $('#en-tela').hidden = true; $('#in-tela').hidden = false; pinta(); scrollTo(0, 0); };

  /* ---------- confirmar e desfazer ---------- */
  const entrada = x => 'ins-' + x.id;
  const confirma = async x => {
    const e = o(x.encontro), q = x.pessoas || 1, conta = await P.contaDoEncontro(x.encontro); if (!e) return P.aviso('O encontro desta inscrição não existe mais.', true); const conv = typeof e.vagas === 'number';
    if (conv && e.vagas < q && !await P.confirma(e.vagas <= 0 ? 'As vagas acabaram' : `Só resta ${n(e.vagas, 'vaga', 'vagas')}`, `Esta inscrição é para ${n(q, 'pessoa', 'pessoas')}. Confirmar mesmo assim?`, 'Confirmar mesmo assim')) return;
    const ops = [{ col: 'inscricoes', id: x.id, dados: { status: 'confirmada', confirmada: Date.now(), descontou: conv ? Math.min(q, Math.max(0, e.vagas)) : 0 } }]; if (conv) ops.push({ col: 'encontros', id: e.id, dados: { vagas: Math.max(0, e.vagas - q) } });
    const linha = { id: entrada(x), nome: x.nome + (x.dupla ? ` e ${x.dupla}` : ''), data: hoje(), pessoas: q, valor: x.valor || 0 }, fim = conta?.status === 'finalizada';
    if (conta && !fim) ops.push({ col: 'contas', id: conta.id, dados: { entradas: [...(conta.entradas || []).filter(i => i.id !== linha.id), linha] } }); else if (!conta) ops.push({ col: 'contas', id: 'enc-' + e.id, dados: { nome: e.titulo, data: e.datas[0], encontro: e.id, status: 'aberta', finalizada: '', anotacoes: '', entradas: [linha], custos: [], criado: Date.now() } });
    return P.tenta(() => Banco.lote(ops), fim ? 'Confirmada. A oficina já foi finalizada em Custos, então o valor não entrou lá.' : 'Pagamento confirmado. O valor já está em Custos.');
  };
  const desfaz = async (x, status, devolve) => {
    const e = o(x.encontro), conta = await P.contaDoEncontro(x.encontro), ops = [{ col: 'inscricoes', id: x.id, dados: { status, descontou: 0, confirmada: 0, devolvido: status === 'cancelada' ? devolve : false } }], fim = conta?.status === 'finalizada', tem = conta?.entradas?.some(i => i.id === entrada(x));
    if (e && typeof e.vagas === 'number' && x.descontou) ops.push({ col: 'encontros', id: e.id, dados: { vagas: e.vagas + x.descontou } }); if (devolve && tem && !fim) ops.push({ col: 'contas', id: conta.id, dados: { entradas: conta.entradas.filter(i => i.id !== entrada(x)) } });
    return P.tenta(() => Banco.lote(ops), devolve && tem && fim ? 'Pronto. A oficina já está finalizada: reabra em Custos para tirar o valor.' : status === 'pendente' ? 'Voltou para aguardando pagamento.' : 'Inscrição cancelada.');
  };
  const cancela = async x => {
    if (x.status === 'pendente') return await P.confirma('Cancelar esta inscrição?', `${x.nome} vai para Cancelados. Dá para voltar atrás.`, 'Cancelar inscrição') && P.tenta(() => Banco.salvar('inscricoes', x.id, { status: 'cancelada' }), 'Inscrição cancelada.');
    const q = await P.pergunta('Cancelar inscrição confirmada', `A vaga volta a ficar livre. O que acontece com os ${real(x.valor)}?`, [['devolve', 'Vou devolver o valor'], ['fica', 'Sem devolução']]); if (q) return desfaz(x, 'cancelada', q === 'devolve');
  };

  /* ---------- ver tudo de uma pessoa ---------- */
  const ver = (x, so) => {
    atual = x.id; const e = o(x.encontro), op = e?.opcoes.find(i => i.nome === x.opcao), certo = op && Math.round(op.preco * 100), l = [];
    $('#in-ver-s').textContent = SIT[x.status]; $('#in-ver-s').className = 'sit ' + (x.status === 'confirmada' ? 'publicado' : ''); $('#in-ver-t').textContent = x.nome;
    if (x.dupla) l.push(['Vem com', esc(x.dupla)]); l.push(['WhatsApp', x.fone ? esc(x.fone) : 'Não informado'], ['Opção', `${esc(x.opcao)}, ${n(x.pessoas || 1, 'pessoa', 'pessoas')}`], ['Valor', real(x.valor) + (x.origem === 'site' && certo && certo !== x.valor ? `<br><span class="erro">No encontro está ${real(certo)}. Confira antes de confirmar.</span>` : '')], ['Código', esc(x.id)], ['Inscrição', `${x.origem === 'site' ? 'Pelo site' : 'Adicionada por você'}, ${quando(x.criado)}`]);
    if (x.confirmada) l.push(['Pagamento confirmado', quando(x.confirmada)]); if (x.origem === 'site') l.push(['Políticas', 'Aceitou o cancelamento, os termos e a privacidade']); if (x.status === 'cancelada' && x.devolvido !== undefined) l.push(['Valor', x.devolvido ? 'Marcado para devolver' : 'Sem devolução']);
    $('#in-ver-d').innerHTML = l.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join(''); if (!so || document.activeElement !== $('#in-nota')) $('#in-nota').value = x.anotacao || '';
    $('#in-pres').hidden = x.status !== 'confirmada' || !e; $('#in-pres-l').innerHTML = e ? e.datas.map(d => `<label class="liga"><input type="checkbox" data-d="${d}"${(x.presenca || []).includes(d) ? ' checked' : ''}><span>Veio em ${P.curta(d)}</span></label>`).join('') : '';
    $('#in-ver-b').innerHTML = `${x.status === 'cancelada' ? '<button type="button" class="bt perigo" data-a="excluir">Excluir</button><button type="button" class="bt leve" data-a="voltar">Reativar</button>' : `<button type="button" class="bt perigo" data-a="cancelar">Cancelar inscrição</button><button type="button" class="bt leve" data-a="editar">Editar</button>`}${x.status === 'confirmada' ? '<button type="button" class="bt leve" data-a="desfazer">Desfazer confirmação</button>' : ''}${fone(x) ? `<a class="bt ${x.status === 'pendente' ? 'leve' : ''}" target="_blank" rel="noopener" href="${esc(zap(x))}">${x.status === 'confirmada' ? 'Avisar no WhatsApp' : 'Chamar no WhatsApp'}</a>` : ''}${x.status === 'pendente' ? '<button type="button" class="bt" data-a="confirmar">Confirmar pagamento</button>' : ''}`;
    if (!$('#in-ver').open) $('#in-ver').showModal();
  };

  /* ---------- adicionar e editar ---------- */
  let ed = null; const F = () => $('#in-form').elements;
  const opcao = () => { const op = o(enc).opcoes[F().opcao.value]; $('#in-dupla').hidden = !op || op.pessoas < 2; if (op) F().valor.value = P.dinheiro.simples(Math.round(op.preco * 100)); };
  const abre = x => { ed = x || null; const e = o(enc), f = F(); $('#in-form').reset(); $('#in-erro').textContent = ''; $('#in-form-t').textContent = x ? 'Editar inscrição' : 'Adicionar inscrito'; f.opcao.innerHTML = e.opcoes.map((i, k) => `<option value="${k}">${esc(i.nome)}, ${P.real(i.preco)}</option>`).join('') + (x && !e.opcoes.some(i => i.nome === x.opcao) ? `<option value="-1">${esc(x.opcao)}</option>` : '');
    /* depois de confirmada, opção e valor já viraram vaga e entrada: para mudar, é preciso desfazer antes */
    const trava = x?.status === 'confirmada'; f.opcao.disabled = f.valor.disabled = trava; $('#in-trava').hidden = !trava; $('#in-pagou').hidden = !!x; if (x) { const k = e.opcoes.findIndex(i => i.nome === x.opcao); f.opcao.value = k; opcao(); f.nome.value = x.nome; f.fone.value = x.fone || ''; f.dupla.value = x.dupla || ''; f.valor.value = P.dinheiro.simples(x.valor || 0); $('#in-dupla').hidden = (x.pessoas || 1) < 2; } else opcao(); $('#in-janela').showModal(); if (!x) f.nome.focus(); };
  const salva = async ev => { ev.preventDefault(); const f = F(), e = o(enc), erro = (t, c) => { $('#in-erro').textContent = t; f[c].focus(); }, nome = f.nome.value.trim(), v = P.dinheiro.centavos(f.valor.value || '0'), op = e.opcoes[f.opcao.value]; if (!nome) return erro('Escreva o nome.', 'nome'); if (v === null) return erro('Confira o valor. Exemplo: 180,00', 'valor');
    const d = { nome, fone: f.fone.value.trim(), dupla: $('#in-dupla').hidden ? '' : f.dupla.value.trim() }; if (ed?.status !== 'confirmada') Object.assign(d, { valor: v }, op ? { opcao: op.nome, pessoas: op.pessoas || 1 } : {}); const novo = !ed, id = ed?.id || 'M' + Banco.novoId().slice(0, 7).toUpperCase(), pago = novo && f.pago.checked; if (novo) Object.assign(d, { encontro: enc, status: 'pendente', origem: 'painel', criado: Date.now() });
    const b = $('#in-form button[type=submit]'); b.disabled = true; let ok = await P.tenta(() => Banco.salvar('inscricoes', id, d), pago ? '' : novo ? 'Inscrição adicionada.' : 'Inscrição atualizada.'); if (ok && pago) await confirma({ id, ...d }); b.disabled = false; if (ok) $('#in-janela').close(); };

  /* ---------- lista para o dia ---------- */
  const baixa = () => { const e = o(enc), cel = v => { let t = String(v ?? ''); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return `"${t.replace(/"/g, '""')}"`; }, l = de(enc).sort((a, b) => a.status.localeCompare(b.status) || a.nome.localeCompare(b.nome)); const li = [['Nome', 'Vem com', 'WhatsApp', 'Opção', 'Pessoas', 'Valor (R$)', 'Situação', 'Inscrição', 'Código', ...e.datas.map(d => 'Presença ' + d.split('-').reverse().join('/')), 'Anotação'], ...l.map(x => [x.nome, x.dupla, x.fone, x.opcao, x.pessoas, P.dinheiro.simples(x.valor || 0).replace(/\./g, ''), SIT[x.status], quando(x.criado), x.id, ...e.datas.map(d => (x.presenca || []).includes(d) ? 'Sim' : ''), x.anotacao])];
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + li.map(i => i.map(cel).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' })); a.download = `inscritos-${e.titulo.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  const copia = async () => { const e = o(enc), c = por(de(enc), 'confirmada').flatMap(x => [x.nome, ...(x.dupla ? x.dupla.split(',').map(s => s.trim()).filter(Boolean) : [])]).sort((a, b) => a.localeCompare(b)); if (!c.length) return P.aviso('Ninguém confirmado ainda.'); try { await navigator.clipboard.writeText(`${e.titulo}, ${datas(e)}\n\n${c.map((x, i) => `${i + 1}. ${x}`).join('\n')}`); P.aviso(`Lista copiada com ${n(c.length, 'pessoa confirmada', 'pessoas confirmadas')}.`); } catch { P.aviso('Não consegui copiar. Use Baixar lista.', true); } };

  P.abas.inscritos = { iniciar() {
    P.ouvir('inscricoes', l => { todas = l.filter(x => x.encontro && x.nome); prontas = true; pinta(); P.pintaEncontros?.(); });
    $('#in-voltar').onclick = volta; $('.menu a[href="#encontros"]').addEventListener('click', volta); $('#in-novo').onclick = () => abre(); $('#in-baixar').onclick = baixa; $('#in-copiar').onclick = copia;
    $('#in-filtros').onclick = e => { const b = e.target.closest('[data-f]'); if (b) { filtro = b.dataset.f; pinta(); } };
    $('#in-lista').onclick = async e => { const li = e.target.closest('.ins'); if (!li || e.target.closest('a')) return; const x = todas.find(i => i.id === li.dataset.id), b = e.target.closest('[data-a]'); if (b) { b.disabled = true; await confirma(x); b.disabled = false; return; } if (e.target.closest('.ins-abre')) ver(x); };
    $('#in-ver-b').onclick = async e => { const b = e.target.closest('[data-a]'); if (!b) return; const x = todas.find(i => i.id === atual), a = b.dataset.a; b.disabled = true;
      if (a === 'confirmar') await confirma(x); if (a === 'cancelar') await cancela(x); if (a === 'desfazer' && await P.confirma('Desfazer a confirmação?', 'A vaga volta a ficar livre e o valor sai das Entradas em Custos.', 'Desfazer')) await desfaz(x, 'pendente', true); if (a === 'voltar') await P.tenta(() => Banco.salvar('inscricoes', x.id, { status: 'pendente' }), 'Voltou para aguardando pagamento.');
      if (a === 'editar') { $('#in-ver').close(); abre(x); } if (a === 'excluir' && await P.confirma('Excluir esta inscrição?', `Os dados de ${x.nome} serão apagados de vez.`)) await P.tenta(() => Banco.apagar('inscricoes', x.id), 'Inscrição excluída.'); b.disabled = false; };
    $('#in-nota').onchange = e => atual && P.tenta(() => Banco.salvar('inscricoes', atual, { anotacao: e.target.value.trim() }), 'Anotação salva.');
    $('#in-pres-l').onchange = () => P.tenta(() => Banco.salvar('inscricoes', atual, { presenca: $$('#in-pres-l input:checked').map(i => i.dataset.d) }));
    F().opcao.onchange = opcao; $('#in-form').onsubmit = salva;
  } };
})();
