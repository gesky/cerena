/* ABA ENCONTROS */
(() => {
  const P = Painel, { $, $$, esc, src } = P; let todos = [], filtro = 'proximos', e = null, sujo = false;
  const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const passou = x => { const d = P.dia(x.datas[0]), [h, m] = (x.inicio || '23:59').split(':'); d.setHours(h, m); return d <= new Date(); };
  const lista = v => v.length < 2 ? v.join('') : v.slice(0, -1).join(', ') + ' e ' + v[v.length - 1];
  const grupo = x => x.status === 'arquivado' ? 'arquivados' : x.status === 'rascunho' ? 'rascunhos' : passou(x) ? 'realizados' : 'proximos';
  const NOMES = { proximos: 'Próximos', rascunhos: 'Rascunhos', realizados: 'Realizados', arquivados: 'Arquivados' };
  const VAZIO = { proximos: 'Nenhum encontro publicado. O site mostra o aviso de que o próximo está sendo preparado.', rascunhos: 'Nenhum rascunho.', realizados: 'Os encontros aparecem aqui sozinhos depois da data.', arquivados: 'Nada arquivado.' };

  const pinta = () => {
    const g = { proximos: [], rascunhos: [], realizados: [], arquivados: [] }; todos.forEach(x => g[grupo(x)].push(x)); Object.values(g).forEach(l => l.sort((a, b) => a.datas[0].localeCompare(b.datas[0]))); g.realizados.reverse();
    $('#enc-filtros').innerHTML = Object.keys(g).map(k => `<button type="button" aria-pressed="${k === filtro}" data-f="${k}">${NOMES[k]}${g[k].length ? ` <b>${g[k].length}</b>` : ''}</button>`).join('');
    $('#enc-lista').innerHTML = g[filtro].map((x, i) => {
      const v = typeof x.vagas === 'number', ins = P.inscritos.de(x.id);
      return `<li class="enc" data-id="${x.id}"><img src="${esc(src(x.foto))}" alt="" loading="lazy">
      <div class="enc-info">${filtro === 'proximos' && !i ? '<span class="selo-destaque">Em destaque no site</span>' : ''}<h3>${esc(x.titulo)}</h3>
        <p>${esc(lista(x.datas.map(P.curta)))}, ${esc(x.inicio)} às ${esc(x.fim)}<br>${esc(x.local)}</p><p>${esc(x.opcoes.map(o => `${o.nome} ${P.real(o.preco)}`).join(', '))}</p>${ins.total ? `<p class="enc-ins"><strong>${ins.ok}</strong> ${ins.ok === 1 ? 'pessoa confirmada' : 'pessoas confirmadas'}${ins.espera ? `, <strong>${ins.espera}</strong> aguardando pagamento` : ''}</p>` : ''}</div>
      ${filtro === 'proximos' ? `<div class="enc-vagas">${v ? `<span>Vagas restantes</span><div><button type="button" data-v="-1" aria-label="Menos uma vaga" ${x.vagas <= 0 ? 'disabled' : ''}>−</button><strong>${x.vagas <= 0 ? 'Esgotado' : x.vagas}</strong><button type="button" data-v="1" aria-label="Mais uma vaga">+</button></div>` : '<span>Vagas sem controle</span>'}</div>` : ''}
      <div class="enc-acoes">${filtro !== 'rascunhos' || ins.total ? `<button type="button" class="bt" data-a="inscritos">Ver inscritos${ins.total ? ` (${ins.total})` : ''}</button>` : ''}<button type="button" class="bt leve" data-a="editar">Editar</button>${filtro === 'proximos' ? `<a class="bt leve" href="../encontro.html?e=${encodeURIComponent(x.id)}" target="_blank">Ver no site</a>` : ''}
        ${filtro === 'rascunhos' || filtro === 'arquivados' ? '<button type="button" class="bt leve" data-a="publicar">Publicar</button>' : ''}<button type="button" class="bt leve" data-a="duplicar">Duplicar</button>${filtro === 'proximos' || filtro === 'realizados' ? '<button type="button" class="bt leve" data-a="custos">Custos</button>' : ''}${filtro !== 'arquivados' ? '<button type="button" class="bt leve" data-a="arquivar">Arquivar</button>' : '<button type="button" class="bt perigo" data-a="excluir">Excluir</button>'}</div></li>`;
    }).join('') || `<li class="vazio">${VAZIO[filtro]}</li>`;
  };
  P.pintaEncontros = pinta;
  const novo = () => ({ titulo: '', chamada: '', datas: [''], inicio: '14:00', fim: '17:00', local: '', endereco: 'Botucatu, SP', opcoes: [{ nome: 'Individual', pessoas: 1, preco: 0 }], vagas: null, foto: '', foto2: '', foto3: '', descricao: [], inclui: ['Todos os materiais necessários'], importante: '', status: 'rascunho' });

  /* ---------- formulário ---------- */
  const f = () => $('#enc-form');
  const linhasDatas = () => $('#f-datas').innerHTML = e.datas.map((d, i) => `<div class="linha"><input type="date" value="${esc(d)}" data-data="${i}" aria-label="Data ${i + 1}">${e.datas.length > 1 ? `<button type="button" class="x" data-tira-data="${i}" aria-label="Tirar esta data">×</button>` : ''}</div>`).join('');
  const linhasOpcoes = () => $('#f-opcoes').innerHTML = e.opcoes.map((o, i) => `<div class="linha opcao"><label>Nome<input value="${esc(o.nome)}" data-o="${i}" data-k="nome" maxlength="40"></label><label>Pessoas<input type="number" min="1" max="20" inputmode="numeric" value="${o.pessoas}" data-o="${i}" data-k="pessoas"></label><label>Valor total (R$)<input inputmode="decimal" value="${o.preco ? String(o.preco).replace('.', ',') : ''}" data-o="${i}" data-k="preco" placeholder="180"></label>${e.opcoes.length > 1 ? `<button type="button" class="x" data-tira-op="${i}" aria-label="Tirar esta opção">×</button>` : ''}</div>`).join('');
  const fotos = () => ['foto', 'foto2', 'foto3'].forEach(k => $(`#f-${k}`).innerHTML = `<label class="envia${e[k] ? ' tem' : ''}">${e[k] ? `<img src="${esc(src(e[k]))}" alt="">` : ''}<span>${e[k] ? 'Trocar foto' : 'Escolher foto'}</span><input type="file" accept="image/*" data-foto="${k}" aria-label="${{ foto: 'Foto principal', foto2: 'Segunda foto', foto3: 'Terceira foto' }[k]}"></label>${e[k] ? `<button type="button" class="x" data-tira-foto="${k}" aria-label="Tirar foto">×</button>` : ''}`);
  const abre = (x, titulo) => {
    e = JSON.parse(JSON.stringify({ ...novo(), ...x })); sujo = false; const F = f(); $('#enc-titulo').textContent = titulo; $('#enc-erros').textContent = '';
    for (const k of ['titulo', 'chamada', 'inicio', 'fim', 'local', 'endereco', 'importante', 'status']) F.elements[k].value = e[k] || ''; F.elements.descricao.value = e.descricao.join('\n'); F.elements.inclui.value = e.inclui.join('\n');
    const c = typeof e.vagas === 'number'; F.elements.controla.checked = c; F.elements.vagas.value = c ? e.vagas : 10; $('#f-vagas').hidden = !c; linhasDatas(); linhasOpcoes(); fotos(); $('#enc-janela').showModal(); $('.janela-corpo', $('#enc-janela')).scrollTop = 0;
  };
  const valida = () => { const x = []; if (!e.titulo) x.push(['titulo', 'Escreva o nome do encontro.']); if (!e.datas.length) x.push([null, 'Escolha pelo menos uma data.']); if (!e.inicio || !e.fim) x.push(['inicio', 'Preencha o horário de início e fim.']); else if (e.fim <= e.inicio) x.push(['fim', 'O horário de fim precisa ser depois do início.']); if (!e.local) x.push(['local', 'Escreva o nome do local.']);
    if (e.opcoes.some(o => !o.nome || !(o.pessoas >= 1))) x.push([null, 'Cada opção de valor precisa de nome e número de pessoas.']); if (e.opcoes.some(o => !(o.preco > 0))) x.push([null, 'Preencha o valor de cada opção.']); if (e.vagas !== null && !(e.vagas >= 0)) x.push(['vagas', 'Informe quantas vagas restam.']);
    if (e.status === 'publicado' && !e.foto) x.push([null, 'Para publicar, escolha a foto principal.']); if (e.status === 'publicado' && !e.chamada) x.push(['chamada', 'Para publicar, escreva a frase de apresentação.']); return x; };
  const junta = () => { const F = f(), v = k => F.elements[k].value.trim(), l = k => v(k).split('\n').map(s => s.trim()).filter(Boolean); for (const k of ['titulo', 'chamada', 'inicio', 'fim', 'local', 'endereco', 'importante', 'status']) e[k] = v(k); e.descricao = l('descricao'); e.inclui = l('inclui'); e.vagas = F.elements.controla.checked ? Math.max(0, Math.round(+F.elements.vagas.value)) : null; e.datas = [...new Set(e.datas.filter(Boolean))].sort(); };
  const fecha = async () => { if (!sujo || await P.confirma('Sair sem salvar?', 'O que você mudou neste encontro vai se perder.', 'Sair sem salvar')) { sujo = false; $('#enc-janela').close(); } };

  /* usados pela Agenda */
  P.abreEncontro = id => { const x = todos.find(t => t.id === id); if (x) abre(x, 'Editar encontro'); }; P.novoEncontro = d => abre({ datas: [d || ''] }, 'Novo encontro');

  P.abas.encontros = { iniciar() {
    P.ouvir('encontros', l => { todos = l.filter(x => x.datas?.length); P.encontros = todos; pinta(); P.pintaInscritos?.(); });
    $('#enc-filtros').onclick = v => { const b = v.target.closest('[data-f]'); if (b) { filtro = b.dataset.f; pinta(); } };
    $('#enc-novo').onclick = () => abre({}, 'Novo encontro');
    $('#enc-lista').onclick = async v => {
      const li = v.target.closest('.enc'), b = v.target.closest('button'); if (!li || !b) return; const x = todos.find(t => t.id === li.dataset.id);
      if (b.dataset.v) return P.tenta(() => Banco.salvar('encontros', x.id, { vagas: Math.max(0, x.vagas + +b.dataset.v) }));
      const a = b.dataset.a;
      if (a === 'inscritos') P.abreInscritos(x.id); if (a === 'editar') abre(x, 'Editar encontro'); if (a === 'custos') P.custosDo(x);
      if (a === 'duplicar') { const { id, criado, ...r } = x; abre({ ...r, datas: [''], status: 'rascunho' }, 'Novo encontro, a partir de uma cópia'); sujo = true; }
      if (a === 'publicar') { if (!x.foto || !x.chamada) { abre({ ...x, status: 'publicado' }, 'Editar encontro'); $('#enc-erros').textContent = 'Falta a foto ou a frase de apresentação para publicar.'; return; } P.tenta(() => Banco.salvar('encontros', x.id, { status: 'publicado' }), passou(x) ? 'Publicado, mas a data já passou: ele fica em Realizados.' : 'Encontro publicado no site.'); }
      if (a === 'arquivar') P.tenta(() => Banco.salvar('encontros', x.id, { status: 'arquivado' }), 'Encontro arquivado. Ele saiu do site.');
      if (a === 'excluir' && await P.confirma('Excluir este encontro?', `"${x.titulo}" será apagado de vez${P.inscritos.de(x.id).ids.length ? ', junto com os dados de quem se inscreveu' : ''}.`)) P.tenta(() => Banco.lote([...P.inscritos.de(x.id).ids.map(id => ({ col: 'inscricoes', id, apagar: true })), { col: 'encontros', id: x.id, apagar: true }]), 'Encontro excluído.');
    };
    const F = f();
    F.addEventListener('input', v => { sujo = true; const t = v.target; if (t.dataset.data) e.datas[t.dataset.data] = t.value; if (t.dataset.o) e.opcoes[t.dataset.o][t.dataset.k] = t.dataset.k === 'nome' ? t.value.trim() : t.dataset.k === 'pessoas' ? Math.round(+t.value) : parseFloat(t.value.replace(/[R$\s]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')) || 0; if (t.name === 'controla') $('#f-vagas').hidden = !t.checked; });
    F.addEventListener('change', async v => { const k = v.target.dataset.foto; if (!k) return; const a = v.target.files[0]; if (!a) return; const l = v.target.closest('.envia'); l.classList.add('ocupado'); const u = await P.tenta(() => P.foto(a, 1000, 240 * 1024)); if (u) { e[k] = u; sujo = true; } fotos(); });
    F.addEventListener('click', v => { const d = v.target.closest('button')?.dataset; if (!d) return; if (d.maisData !== undefined) { e.datas.push(''); sujo = true; linhasDatas(); $$('#f-datas input').pop().focus(); } if (d.tiraData) { e.datas.splice(d.tiraData, 1); sujo = true; linhasDatas(); } if (d.maisOp !== undefined) { e.opcoes.push(e.opcoes.length === 1 ? { nome: 'Dupla', pessoas: 2, preco: 0 } : { nome: '', pessoas: 1, preco: 0 }); sujo = true; linhasOpcoes(); } if (d.tiraOp) { e.opcoes.splice(d.tiraOp, 1); sujo = true; linhasOpcoes(); } if (d.tiraFoto) { e[d.tiraFoto] = ''; sujo = true; fotos(); } });
    F.onsubmit = async v => { v.preventDefault(); junta(); const x = valida(); $('#enc-erros').innerHTML = x.map(i => esc(i[1])).join('<br>'); if (x.length) { if (!e.datas.length) { e.datas = ['']; linhasDatas(); } const c = x.find(i => i[0]); if (c) F.elements[c[0]].focus(); else $('#enc-erros').scrollIntoView({ block: 'nearest' }); return; }
      const { id, ...d } = e; if (!id) d.criado = Date.now(); const b = $('#enc-salvar'); b.disabled = true; const ok = await P.tenta(() => Banco.salvar('encontros', id, d), e.status === 'publicado' ? 'Salvo. O site já mostra a nova versão.' : 'Encontro salvo.'); b.disabled = false; if (ok) { sujo = false; filtro = grupo({ ...e }); pinta(); $('#enc-janela').close(); } };
    $('#enc-janela').addEventListener('cancel', v => { v.preventDefault(); fecha(); });
    addEventListener('beforeunload', v => { if (sujo && $('#enc-janela').open) v.preventDefault(); });
  } };
})();
