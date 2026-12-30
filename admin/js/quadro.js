/* ABA QUADRO: listas e cartões, no estilo do Trello */
(() => {
  const P = Painel, { $, $$, esc, src } = P; let listas = [], cartoes = [], etiquetas = [], atual = null, espera = false, busca = '', filtro = new Set(), rascunho = null;
  const tinta = 'var(--marrom)', de = id => etiquetas.find(e => e.id === id), naLista = id => cartoes.filter(c => c.lista === id && !c.arquivado).sort((a, b) => a.ordem - b.ordem);
  const hoje = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const prazo = c => { if (!c.prazo) return ''; const n = Math.round((P.dia(c.prazo) - hoje()) / 864e5), cl = c.feito ? 'ok' : n < 0 ? 'tarde' : n <= 2 ? 'perto' : ''; return `<span class="prazo ${cl}">${c.feito ? 'Feito' : n < 0 ? 'Atrasado, ' + P.curta(c.prazo) : n === 0 ? 'Hoje' : n === 1 ? 'Amanhã' : P.curta(c.prazo)}</span>`; };
  const visivel = c => (!busca || (c.titulo + ' ' + (c.descricao || '') + ' ' + (c.checklist || []).map(i => i.t).join(' ')).toLowerCase().includes(busca)) && (!filtro.size || (c.etiquetas || []).some(x => filtro.has(x)));
  const cartao = c => { const k = c.checklist || [], f = k.filter(i => i.ok).length, enc = c.encontro && P.encontros?.find(e => e.id === c.encontro); return `<li class="cartao${c.feito ? ' feito' : ''}" data-id="${c.id}" data-ordem="${c.ordem}" tabindex="0" role="button" aria-label="Abrir cartão: ${esc(c.titulo)}">${c.foto ? `<img src="${esc(src(c.foto))}" alt="" draggable="false">` : ''}${(c.etiquetas || []).map(de).filter(Boolean).length ? `<div class="ets">${c.etiquetas.map(de).filter(Boolean).map(e => `<span style="background:${esc(e.cor)}">${esc(e.nome)}</span>`).join('')}</div>` : ''}<p>${esc(c.titulo)}</p>${c.prazo || k.length || c.descricao || enc ? `<div class="infos">${prazo(c)}${k.length ? `<span class="${f === k.length ? 'prazo ok' : ''}">${f} de ${k.length} itens</span>` : ''}${enc ? `<span>${esc(enc.titulo)}</span>` : ''}${c.descricao ? '<span>Com anotação</span>' : ''}</div>` : ''}</li>`; };

  const pinta = () => {
    if (P.arrastando()) { espera = true; return; } espera = false; const q = $('#quadro'), x = q.scrollLeft, ys = Object.fromEntries($$('.lista', q).map(l => [l.dataset.id, $('.cartoes', l).scrollTop])), foco = document.activeElement?.closest?.('.novo-cartao textarea') ? rascunho : null;
    q.innerHTML = listas.map(l => { const cs = naLista(l.id), vs = cs.filter(visivel); return `<section class="lista" data-id="${l.id}" data-ordem="${l.ordem}" aria-label="Lista ${esc(l.nome)}"><header class="lista-topo"><h2>${esc(l.nome)}</h2><span>${vs.length === cs.length ? cs.length : `${vs.length} de ${cs.length}`}</span><button type="button" class="mais" data-lista aria-label="Opções da lista ${esc(l.nome)}"><svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></button></header><ol class="cartoes rola-y">${vs.map(cartao).join('')}</ol>${rascunho?.lista === l.id ? `<form class="novo-cartao"><textarea rows="2" aria-label="Título do cartão" placeholder="O que precisa ser feito?">${esc(rascunho.texto)}</textarea><div><button class="bt" type="submit">Adicionar</button><button class="bt leve" type="button" data-desiste>Fechar</button></div></form>` : `<button type="button" class="add" data-novo>Adicionar cartão</button>`}</section>`; }).join('') + `<form class="nova-lista"><input aria-label="Nome da nova lista" placeholder="Nova lista" maxlength="40"><button class="bt" type="submit">Criar</button></form>`;
    q.scrollLeft = x; $$('.lista', q).forEach(l => $('.cartoes', l).scrollTop = ys[l.dataset.id] || 0); if (foco) { const t = $('.novo-cartao textarea'); t?.focus(); t?.setSelectionRange(t.value.length, t.value.length); }
    $('#q-ets').innerHTML = etiquetas.map(e => `<button type="button" data-et="${e.id}" aria-pressed="${filtro.has(e.id)}"><i style="background:${esc(e.cor)}"></i>${esc(e.nome)}</button>`).join('');
    const a = cartoes.filter(c => c.arquivado).length; $('#q-arquivo').textContent = a ? `Arquivados (${a})` : 'Arquivados';
    if ($('#q-arq-janela').open) pintaArquivo();
  };
  P.quadroPendente = () => { if (espera) pinta(); };
  const muda = (id, d) => P.tenta(() => Banco.salvar('quadro_cartoes', id, d));
  const fimDa = id => { const c = naLista(id); return c.length ? c[c.length - 1].ordem + 1000 : 1000; };

  /* ---------- cartão aberto ---------- */
  const grava = d => { Object.assign(atual, d); return muda(atual.id, d); };
  const abre = c => { atual = JSON.parse(JSON.stringify(c)); const d = $('#cart-janela'); $('#c-titulo').value = c.titulo; $('#c-desc').value = c.descricao || ''; $('#c-prazo').value = c.prazo || ''; $('#c-feito').checked = !!c.feito;
    $('#c-lista').innerHTML = listas.map(l => `<option value="${l.id}"${l.id === c.lista ? ' selected' : ''}>${esc(l.nome)}</option>`).join(''); $('#c-encontro').innerHTML = '<option value="">Nenhum</option>' + (P.encontros || []).filter(e => e.status !== 'arquivado' || e.id === c.encontro).sort((a, b) => b.datas[0].localeCompare(a.datas[0])).map(e => `<option value="${e.id}"${e.id === c.encontro ? ' selected' : ''}>${esc(e.titulo)}, ${P.curta(e.datas[0])}</option>`).join('');
    ets(); lista(); capa(); if (!d.open) d.showModal(); ajusta($('#c-titulo')); ajusta($('#c-desc')); };
  const ajusta = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 3 + 'px'; };
  const ets = () => $('#c-ets').innerHTML = etiquetas.map(e => `<button type="button" data-et="${e.id}" aria-pressed="${(atual.etiquetas || []).includes(e.id)}" style="--c:${esc(e.cor)}">${esc(e.nome)}</button>`).join('');
  const lista = () => { const k = atual.checklist || [], f = k.filter(i => i.ok).length; $('#c-check').innerHTML = k.map((i, n) => `<li><input type="checkbox" id="ck${n}" data-n="${n}"${i.ok ? ' checked' : ''} aria-label="${esc(i.t)}"><input class="ck-texto" data-t="${n}" value="${esc(i.t)}" aria-label="Texto do item"><button type="button" class="x" data-x="${n}" aria-label="Tirar item">×</button></li>`).join(''); $('#c-barra').hidden = !k.length; $('#c-barra i').style.width = (k.length ? f / k.length * 100 : 0) + '%'; $('#c-conta').textContent = k.length ? `${f} de ${k.length}` : ''; };
  const capa = () => { $('#c-capa').innerHTML = atual.foto ? `<img src="${esc(src(atual.foto))}" alt="Foto do cartão">` : ''; $('#c-tira').hidden = !atual.foto; $('#c-foto-t').textContent = atual.foto ? 'Trocar foto' : 'Colocar foto'; };
  const pintaArquivo = () => { const a = cartoes.filter(c => c.arquivado); $('#arq-lista').innerHTML = a.map(c => `<li data-id="${c.id}"><p>${esc(c.titulo)}</p><button type="button" class="bt leve" data-volta>Restaurar</button><button type="button" class="bt perigo" data-apaga>Excluir</button></li>`).join('') || '<li class="vazio">Nenhum cartão arquivado.</li>'; };

  /* usado pela aba Formulários: resposta vira afazer */
  P.novoCartao = async (titulo, descricao) => { const l = listas[0]; if (!l) throw new Error('Crie uma lista no Quadro antes.'); await Banco.salvar('quadro_cartoes', null, { titulo, descricao, lista: l.id, ordem: fimDa(l.id), criado: Date.now(), etiquetas: [], checklist: [] }); return l.nome; };

  P.abreCartao = id => { const c = cartoes.find(x => x.id === id); if (c) abre(c); };

  P.abas.quadro = { iniciar() {
    const q = $('#quadro');
    P.ouvir('quadro_ajustes', l => { etiquetas = l.find(x => x.id === 'etiquetas')?.itens || []; pinta(); });
    P.ouvir('quadro_listas', l => { listas = l.sort((a, b) => a.ordem - b.ordem); pinta(); });
    P.ouvir('quadro_cartoes', l => { cartoes = l; pinta(); });
    $('#q-busca').oninput = e => { busca = e.target.value.trim().toLowerCase(); pinta(); };
    $('#q-ets').onclick = e => { const b = e.target.closest('[data-et]'); if (!b) return; filtro.has(b.dataset.et) ? filtro.delete(b.dataset.et) : filtro.add(b.dataset.et); pinta(); };

    q.addEventListener('click', async e => {
      const l = e.target.closest('.lista'), c = e.target.closest('.cartao');
      if (c) return abre(cartoes.find(x => x.id === c.dataset.id));
      if (e.target.closest('[data-novo]')) { rascunho = { lista: l.dataset.id, texto: '' }; pinta(); $('.novo-cartao textarea').focus(); $('.novo-cartao').scrollIntoView({ block: 'nearest' }); }
      if (e.target.closest('[data-desiste]')) { rascunho = null; pinta(); }
      if (e.target.closest('[data-lista]')) { const x = listas.find(i => i.id === l.dataset.id), i = listas.indexOf(x), d = $('#lista-janela'); $('#l-nome').value = x.nome; d.dataset.id = x.id; $('#l-antes').disabled = !i; $('#l-depois').disabled = i === listas.length - 1; d.showModal(); }
    });
    q.addEventListener('keydown', e => { if (e.target.classList.contains('cartao') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.target.click(); } if (e.target.matches('.novo-cartao textarea')) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.target.form.requestSubmit(); } if (e.key === 'Escape') { rascunho = null; pinta(); } } });
    q.addEventListener('input', e => { if (e.target.matches('.novo-cartao textarea')) rascunho.texto = e.target.value; });
    q.addEventListener('submit', async e => { e.preventDefault(); if (e.target.matches('.nova-lista')) { const n = $('input', e.target).value.trim(); if (n) { $('input', e.target).value = ''; await P.tenta(() => Banco.salvar('quadro_listas', null, { nome: n, ordem: (listas.length ? listas[listas.length - 1].ordem : 0) + 1000 })); q.scrollLeft = q.scrollWidth; } return; }
      const t = rascunho.texto.trim(), l = rascunho.lista; if (!t) return; rascunho.texto = ''; $('.novo-cartao textarea').value = ''; if (await P.tenta(() => Banco.salvar('quadro_cartoes', null, { titulo: t, lista: l, ordem: fimDa(l), criado: Date.now(), etiquetas: [], checklist: [] }))) { const u = $(`.lista[data-id="${l}"] .cartoes`); if (u) u.scrollTop = u.scrollHeight; } });
    P.arrasta({ raiz: q, item: '.cartao', area: (s, x) => { const l = s.closest('.lista') || $$('.lista', q).find(i => { const r = i.getBoundingClientRect(); return x >= r.left && x <= r.right; }); return l && $('.cartoes', l); }, rolagem: () => q, aoSoltar: el => { const l = el.closest('.lista').dataset.id, o = P.ordemEntre(el), c = cartoes.find(x => x.id === el.dataset.id); c.lista = l; c.ordem = o; muda(c.id, { lista: l, ordem: o }); } });
    P.arrasta({ raiz: q, item: '.lista', alca: '.lista-topo', modo: 'horizontal', area: s => s.closest('#quadro'), rolagem: () => q, aoSoltar: el => { const o = P.ordemEntre(el), l = listas.find(x => x.id === el.dataset.id); l.ordem = o; P.tenta(() => Banco.salvar('quadro_listas', l.id, { ordem: o })); } });

    /* lista */
    const lj = $('#lista-janela'), idx = () => listas.findIndex(x => x.id === lj.dataset.id);
    $('#lista-form').onsubmit = async e => { e.preventDefault(); const n = $('#l-nome').value.trim(); if (n && await P.tenta(() => Banco.salvar('quadro_listas', lj.dataset.id, { nome: n }))) lj.close(); };
    const troca = async p => { const i = idx(), a = listas[i], b = listas[i + p]; if (b && await P.tenta(() => Banco.lote([{ col: 'quadro_listas', id: a.id, dados: { ordem: b.ordem } }, { col: 'quadro_listas', id: b.id, dados: { ordem: a.ordem } }]))) lj.close(); };
    $('#l-antes').onclick = () => troca(-1); $('#l-depois').onclick = () => troca(1);
    $('#l-arquivar').onclick = async () => { const cs = naLista(lj.dataset.id); if (!cs.length) return P.aviso('Esta lista não tem cartões.'); if (await P.tenta(() => Banco.lote(cs.map(c => ({ col: 'quadro_cartoes', id: c.id, dados: { arquivado: true } }))), `${cs.length === 1 ? '1 cartão arquivado' : cs.length + ' cartões arquivados'}.`)) lj.close(); };
    $('#l-excluir').onclick = async () => { const id = lj.dataset.id, cs = cartoes.filter(c => c.lista === id); if (await P.confirma('Excluir esta lista?', cs.length ? `Os cartões dela (${cs.length}) vão para Arquivados.` : 'Ela está vazia.', 'Excluir lista')) { if (await P.tenta(() => Banco.lote([...cs.map(c => ({ col: 'quadro_cartoes', id: c.id, dados: { arquivado: true } })), { col: 'quadro_listas', id, apagar: true }]), 'Lista excluída.')) lj.close(); } };

    /* cartão: cada mudança é salva na hora */
    const cj = $('#cart-janela');
    $('#c-titulo').oninput = e => ajusta(e.target); $('#c-desc').oninput = e => ajusta(e.target); $('#c-titulo').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } };
    $('#c-titulo').onchange = e => { const t = e.target.value.trim(); t ? grava({ titulo: t }) : e.target.value = atual.titulo; }; $('#c-desc').onchange = e => grava({ descricao: e.target.value.trim() });
    $('#c-prazo').onchange = e => grava({ prazo: e.target.value }); $('#c-feito').onchange = e => grava({ feito: e.target.checked }); $('#c-encontro').onchange = e => grava({ encontro: e.target.value }); $('#c-lista').onchange = e => grava({ lista: e.target.value, ordem: fimDa(e.target.value) });
    $('#c-ets').onclick = e => { const b = e.target.closest('[data-et]'); if (!b) return; const s = new Set(atual.etiquetas || []); s.has(b.dataset.et) ? s.delete(b.dataset.et) : s.add(b.dataset.et); grava({ etiquetas: [...s] }); ets(); };
    $('#c-check').addEventListener('change', e => { const k = atual.checklist; if (e.target.dataset.n) k[e.target.dataset.n].ok = e.target.checked; if (e.target.dataset.t) { const t = e.target.value.trim(); if (t) k[e.target.dataset.t].t = t; else k.splice(e.target.dataset.t, 1); } grava({ checklist: k }); lista(); });
    $('#c-check').addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (b) { atual.checklist.splice(b.dataset.x, 1); grava({ checklist: atual.checklist }); lista(); } });
    $('#c-item').onsubmit = e => { e.preventDefault(); const i = $('input', e.target), t = i.value.trim(); if (!t) return; i.value = ''; grava({ checklist: [...(atual.checklist || []), { t, ok: false }] }); lista(); i.focus(); };
    $('#c-foto').onchange = async e => { const a = e.target.files[0]; e.target.value = ''; if (!a) return; const u = await P.tenta(() => P.foto(a, 800, 180 * 1024)); if (u) { grava({ foto: u }); capa(); } }; $('#c-tira').onclick = () => { grava({ foto: '' }); capa(); };
    $('#c-duplicar').onclick = async () => { const { id, ...d } = atual, v = naLista(atual.lista), i = v.findIndex(x => x.id === id), p = v[i + 1]; if (await P.tenta(() => Banco.salvar('quadro_cartoes', null, { ...d, titulo: d.titulo + ' (cópia)', feito: false, checklist: (d.checklist || []).map(k => ({ ...k, ok: false })), ordem: p ? (d.ordem + p.ordem) / 2 : d.ordem + 1000, criado: Date.now() }), 'Cartão duplicado.')) cj.close(); };
    $('#c-arquivar').onclick = async () => { if (await P.tenta(() => Banco.salvar('quadro_cartoes', atual.id, { arquivado: true }), 'Cartão arquivado.')) cj.close(); };
    cj.addEventListener('close', () => { const t = $('#c-titulo').value.trim(), s = $('#c-desc').value.trim(), d = {}; if (t && t !== atual.titulo) d.titulo = t; if (s !== (atual.descricao || '')) d.descricao = s; if (Object.keys(d).length) grava(d); });

    /* arquivados e etiquetas */
    $('#q-arquivo').onclick = () => { pintaArquivo(); $('#q-arq-janela').showModal(); };
    $('#arq-lista').onclick = async e => { const li = e.target.closest('[data-id]'); if (!li) return; const c = cartoes.find(x => x.id === li.dataset.id); if (e.target.closest('[data-volta]')) { const l = listas.find(x => x.id === c.lista) || listas[0]; if (!l) return P.aviso('Crie uma lista antes de restaurar.', true); await P.tenta(() => Banco.salvar('quadro_cartoes', c.id, { arquivado: false, lista: l.id, ordem: fimDa(l.id) }), `Restaurado em ${l.nome}.`); } if (e.target.closest('[data-apaga]') && await P.confirma('Excluir este cartão?', `"${c.titulo}" será apagado de vez.`)) await P.tenta(() => Banco.apagar('quadro_cartoes', c.id), 'Cartão excluído.'); };
    let ed = []; const CORES = ['#63adb0', '#d37f9b', '#eacb80', '#b9d17f', '#c3a6d8', '#d9694f', '#9db7e0', '#c9a27e'];
    const pe = () => $('#et-lista').innerHTML = ed.map((e, i) => `<li><input type="color" value="${esc(e.cor)}" data-cor="${i}" aria-label="Cor"><input value="${esc(e.nome)}" data-nome="${i}" maxlength="24" aria-label="Nome da etiqueta"><button type="button" class="x" data-x="${i}" aria-label="Excluir etiqueta">×</button></li>`).join('');
    $('#q-etiquetas').onclick = () => { ed = JSON.parse(JSON.stringify(etiquetas)); pe(); $('#et-janela').showModal(); };
    $('#et-lista').oninput = e => { if (e.target.dataset.cor) ed[e.target.dataset.cor].cor = e.target.value; if (e.target.dataset.nome) ed[e.target.dataset.nome].nome = e.target.value; }; $('#et-lista').onclick = e => { const b = e.target.closest('[data-x]'); if (b) { ed.splice(b.dataset.x, 1); pe(); } };
    $('#et-mais').onclick = () => { ed.push({ id: Banco.novoId().slice(0, 8), nome: '', cor: CORES[ed.length % CORES.length] }); pe(); $$('#et-lista [data-nome]').pop().focus(); };
    $('#et-form').onsubmit = async e => { e.preventDefault(); const l = ed.map(x => ({ ...x, nome: x.nome.trim() })).filter(x => x.nome); filtro.forEach(f => l.some(x => x.id === f) || filtro.delete(f)); if (await P.tenta(() => Banco.salvar('quadro_ajustes', 'etiquetas', { itens: l }), 'Etiquetas salvas.')) $('#et-janela').close(); };
  } };
})();
