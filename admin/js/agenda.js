/* ABA AGENDA: mês, semana e lista. Junta os compromissos da Amanda (coleção agenda), os encontros,
   os prazos do Quadro e os feriados. Encontros e prazos são lidos de onde já vivem, nada é copiado. */
(() => {
  const P = Painel, { $, $$, esc } = P;
  const TIPOS = { oficina: ['Oficina particular', '#a9d5d7'], aula: ['Aula', '#cfe3a0'], encomenda: ['Encomenda', '#f2db9f'], compras: ['Compras', '#dccbe8'], reuniao: ['Reunião', '#f3c8b0'], pessoal: ['Pessoal', '#ecc9d2'], outro: ['Outro', '#dfd1b8'] };
  const FONTES = { ag: ['Compromissos', '#f2db9f'], en: ['Encontros', '#63adb0'], pr: ['Prazos do Quadro', '#fffdf8'], fe: ['Feriados e datas', '#d37f9b'] };
  const REPETE = { '': 'Não repete', semana: 'Toda semana', quinzena: 'A cada duas semanas', mes: 'Todo mês', ano: 'Todo ano' };
  const DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'], MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const limpa = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const guarda = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('cerena-agenda:' + k)); localStorage.setItem('cerena-agenda:' + k, JSON.stringify(v)); } catch { return null; } };
  const cel = matchMedia('(max-width:860px)');

  /* ---------- datas ---------- */
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, hoje = () => iso(new Date());
  const mais = (s, n) => { const d = P.dia(s); d.setDate(d.getDate() + n); return iso(d); }, entre = (a, b) => Math.round((P.dia(b) - P.dia(a)) / 864e5);
  const domingo = s => mais(s, -P.dia(s).getDay()), min = h => { const [a, b] = h.split(':').map(Number); return a * 60 + b; }, hhmm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const hora = h => h.replace(/^0/, '').replace(':00', 'h').replace(':', 'h'), maiu = t => t[0].toUpperCase() + t.slice(1);
  const extenso = s => { const d = P.dia(s); return `${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}${d.getFullYear() !== new Date().getFullYear() ? ' de ' + d.getFullYear() : ''}`; };
  const perto = s => ({ '-1': 'Ontem', 0: 'Hoje', 1: 'Amanhã' })[entre(hoje(), s)];

  let agenda = [], encontros = [], cartoes = [], vista = guarda('vista') || 'mes', foco = hoje(), dia = hoje(), alcance = 90, busca = '', fora = new Set(guarda('fora') || []), rolou = false;

  /* ---------- feriados nacionais e datas que mexem com a agenda ---------- */
  const memo = {}, feriados = a => memo[a] ||= (() => {
    const g = a % 19, c = Math.floor(a / 100), h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30, i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11)), j = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7, l = i - j, m = 3 + Math.floor((l + 40) / 44), pascoa = iso(new Date(a, m - 1, l + 28 - 31 * Math.floor(m / 4)));
    const seg = mes => { const p = new Date(a, mes, 1); return iso(new Date(a, mes, 1 + (7 - p.getDay()) % 7 + 7)); };
    return [['01-01', 'Ano-Novo', 1], ['03-08', 'Dia da Mulher'], ['04-21', 'Tiradentes', 1], ['05-01', 'Dia do Trabalho', 1], ['06-12', 'Dia dos Namorados'], ['09-07', 'Independência', 1], ['10-12', 'Aparecida e Dia das Crianças', 1], ['10-15', 'Dia dos Professores'], ['11-02', 'Finados', 1], ['11-15', 'Proclamação da República', 1], ['11-20', 'Consciência Negra', 1], ['12-25', 'Natal', 1]].map(([d, t, f]) => [`${a}-${d}`, t, f])
      .concat([[mais(pascoa, -47), 'Carnaval'], [mais(pascoa, -2), 'Sexta-feira Santa', 1], [pascoa, 'Páscoa'], [mais(pascoa, 60), 'Corpus Christi'], [seg(4), 'Dia das Mães'], [seg(7), 'Dia dos Pais']]);
  })();

  /* em que dias um compromisso começa, contando as repetições */
  const comecos = (x, de, ate) => {
    const dur = x.diaTodo && x.ate ? Math.max(0, entre(x.dia, x.ate)) : 0, r = [], fim = x.repete && x.repeteAte && x.repeteAte < ate ? x.repeteAte : ate, poe = d => { if (d <= fim && mais(d, dur) >= de && !(x.fora || []).includes(d)) r.push(d); };
    if (!x.repete) poe(x.dia);
    else if (x.repete === 'semana' || x.repete === 'quinzena') { const p = x.repete === 'semana' ? 7 : 14; for (let d = mais(x.dia, Math.max(0, Math.floor((entre(x.dia, de) - dur) / p)) * p); d <= fim; d = mais(d, p)) poe(d); }
    else { const b = P.dia(x.dia), p = x.repete === 'mes' ? 1 : 12, d0 = P.dia(de); for (let i = Math.max(0, Math.floor(((d0.getFullYear() - b.getFullYear()) * 12 + d0.getMonth() - b.getMonth()) / p) - 2); ; i++) { const d = new Date(b.getFullYear(), b.getMonth() + i * p, 1), m = d.getMonth(); d.setDate(b.getDate()); if (iso(d) > fim) break; if (d.getMonth() === m) poe(iso(d)); } }
    return { dur, r };
  };
  /* tudo o que cai no período, separado por dia */
  const itens = (de, ate, tudo) => {
    const m = new Map(), poe = (d, i) => { if (d < de || d > ate || (!tudo && fora.has(i.k))) return; m.has(d) || m.set(d, []); m.get(d).push({ ...i, dia: d }); };
    agenda.forEach(x => { const { dur, r } = comecos(x, de, ate); r.forEach(o => { for (let n = 0; n <= dur; n++) poe(mais(o, n), { k: 'ag', id: x.id, oc: o, t: x.titulo, ini: x.diaTodo ? '' : x.inicio, fim: x.diaTodo ? '' : x.fim, cor: (TIPOS[x.tipo] || TIPOS.outro)[1], sub: x.local, meio: n > 0, vai: n < dur, movel: !x.repete, busca: `${x.titulo} ${x.local || ''} ${x.notas || ''} ${(TIPOS[x.tipo] || TIPOS.outro)[0]}` }); }); });
    encontros.filter(x => x.status !== 'arquivado').forEach(x => x.datas.forEach((d, n) => poe(d, { k: 'en', id: x.id, oc: d, t: x.titulo, ini: x.inicio, fim: x.fim, cor: '#63adb0', sub: x.local, rasc: x.status === 'rascunho', parte: x.datas.length > 1 ? `${n + 1} de ${x.datas.length}` : '', busca: `${x.titulo} ${x.local} encontro` })));
    cartoes.filter(c => c.prazo && !c.arquivado).forEach(c => poe(c.prazo, { k: 'pr', id: c.id, oc: c.prazo, t: c.titulo, ini: '', cor: '#fffdf8', feito: c.feito, movel: true, busca: `${c.titulo} ${c.descricao || ''}` }));
    for (let a = +de.slice(0, 4); a <= +ate.slice(0, 4); a++) feriados(a).forEach(([d, t, f]) => poe(d, { k: 'fe', t, ini: '', feriado: f, busca: t }));
    const peso = i => i.k === 'fe' ? 0 : i.ini ? 2 : 1; m.forEach(l => l.sort((a, b) => peso(a) - peso(b) || a.ini.localeCompare(b.ini) || a.t.localeCompare(b.t))); return m;
  };

  /* ---------- desenho ---------- */
  const classe = i => `ev ev-${i.k}${i.rasc ? ' rasc' : ''}${i.feito ? ' feito' : ''}${i.meio ? ' meio' : ''}${i.vai ? ' vai' : ''}${i.dia < hoje() ? ' foi' : ''}`;
  const dados = i => `data-k="${i.k}" data-id="${esc(i.id)}" data-oc="${i.oc}" data-d="${i.dia}"${i.movel ? ' data-movel' : ''}`;
  const etiqueta = i => i.k === 'fe' ? `<span class="ev ev-fe">${esc(i.t)}</span>` : `<button type="button" class="${classe(i)}" style="--c:${i.cor}" ${dados(i)} title="${esc(i.t)}">${i.ini ? `<i>${hora(i.ini)}</i>` : ''}<span>${esc(i.t)}</span></button>`;
  const quando = i => i.ini ? `${hora(i.ini)} às ${hora(i.fim)}` : i.k === 'pr' ? 'Prazo' : 'Dia inteiro';
  const linha = i => i.k === 'fe' ? `<li class="ag-li fe"><span class="ag-h"></span><span class="ag-t">${esc(i.t)}${i.feriado ? '<small>Feriado nacional</small>' : ''}</span></li>` : `<li><button type="button" class="ag-li${i.feito ? ' feito' : ''}${i.rasc ? ' rasc' : ''}" style="--c:${i.cor}" ${dados(i)}><span class="ag-h">${quando(i)}</span><span class="ag-t"><strong>${esc(i.t)}</strong><small>${[i.k === 'en' ? (i.rasc ? 'Encontro em rascunho' : 'Encontro') + (i.parte ? ` (${i.parte})` : '') : i.k === 'pr' ? (i.feito ? 'Quadro, feito' : 'Quadro') : '', i.sub].filter(Boolean).map(esc).join(', ')}</small></span></button></li>`;
  const cabDia = d => `${perto(d) ? `<b>${perto(d)}</b>, ` : ''}${perto(d) ? extenso(d) : maiu(extenso(d))}`;

  const pintaMes = () => {
    const [a, m] = foco.split('-').map(Number), pri = `${foco.slice(0, 7)}-01`, ult = iso(new Date(a, m, 0)), de = domingo(pri), ate = mais(domingo(ult), 6), mapa = itens(de, ate), h = hoje(), max = innerHeight > 860 ? 4 : 3; let s = '';
    for (let d = de; d <= ate; d = mais(d, 1)) {
      const l = mapa.get(d) || [], cabe = l.length > max ? max - 1 : max, n = l.length - cabe, dt = P.dia(d);
      s += `<div class="ag-d${d.slice(0, 7) !== foco.slice(0, 7) ? ' outro' : ''}${d === h ? ' hoje' : ''}${d === dia ? ' sel' : ''}${dt.getDay() % 6 ? '' : ' fds'}" data-dia="${d}"><button type="button" class="ag-n" data-abre="${d}" aria-label="${extenso(d)}${l.length ? `, ${l.length === 1 ? '1 item' : l.length + ' itens'}` : ''}"${d === h ? ' aria-current="date"' : ''}>${dt.getDate()}</button>
        <div class="ag-evs">${l.slice(0, cabe).map(etiqueta).join('')}${n > 0 ? `<button type="button" class="ag-mais" data-abre="${d}">mais ${n}</button>` : ''}</div><div class="ag-pts" aria-hidden="true">${l.slice(0, 4).map(i => `<i class="${classe(i)}" style="--c:${i.cor || ''}"></i>`).join('')}</div></div>`;
    }
    const doDia = mapa.get(dia) || itens(dia, dia).get(dia) || [];
    $('#ag-corpo').innerHTML = `<div class="ag-mes"><div class="ag-sem" aria-hidden="true">${DIAS.map(x => `<span>${cel.matches ? x[0].toUpperCase() : maiu(x.slice(0, 3))}</span>`).join('')}</div><div class="ag-grade">${s}</div></div>
      <section class="ag-dia so-cel-b" aria-live="polite"><h2>${cabDia(dia)}</h2><ul class="ag-ul">${doDia.map(linha).join('') || '<li class="ag-nada">Dia livre.</li>'}</ul><button type="button" class="bt leve" data-novo="${dia}">Adicionar neste dia</button></section>`;
  };

  /* horários que se encontram dividem a largura */
  const encaixa = l => { const r = []; let g = [], fim = -1; const fecha = () => { const cols = []; g.forEach(i => { let c = cols.findIndex(f => f <= i.a); if (c < 0) c = cols.length; cols[c] = i.b; i.c = c; }); g.forEach(i => i.n = cols.length); r.push(...g); g = []; }; l.map(i => ({ ...i, a: min(i.ini), b: Math.max(min(i.fim), min(i.ini) + 30) })).sort((x, y) => x.a - y.a || y.b - x.b).forEach(i => { if (g.length && i.a >= fim) { fecha(); fim = -1; } g.push(i); fim = Math.max(fim, i.b); }); fecha(); return r; };
  const H = 52, qtd = () => cel.matches ? 3 : 7, inicioSemana = () => cel.matches ? foco : domingo(foco);
  const pintaSemana = () => {
    const de = inicioSemana(), ds = Array.from({ length: qtd() }, (_, i) => mais(de, i)), mapa = itens(de, ds[ds.length - 1]), h = hoje(), ant = $('.ag-rola')?.scrollTop;
    $('#ag-corpo').innerHTML = `<div class="ag-semana" style="--n:${ds.length};--h:${H}px"><div class="ag-topo"><span></span>${ds.map(d => { const x = P.dia(d); return `<div class="${d === h ? 'hoje' : ''}"><small>${maiu(DIAS[x.getDay()].slice(0, 3))}</small><b>${x.getDate()}</b></div>`; }).join('')}<span class="ag-rot">Dia todo</span>${ds.map(d => `<div class="ag-todo" data-dia="${d}">${(mapa.get(d) || []).filter(i => !i.ini).map(etiqueta).join('')}</div>`).join('')}</div>
      <div class="ag-rola" tabindex="0" aria-label="Horários"><div class="ag-horas">${Array.from({ length: 23 }, (_, i) => `<span style="top:${(i + 1) * H}px">${i + 1}h</span>`).join('')}</div>${ds.map(d => `<div class="ag-col${d === h ? ' hoje' : ''}" data-dia="${d}" data-col>${encaixa((mapa.get(d) || []).filter(i => i.ini)).map(i => `<button type="button" class="${classe(i)}${i.b - i.a <= 60 ? ' curto' : ''}" style="--c:${i.cor};top:${i.a / 60 * H}px;height:${(i.b - i.a) / 60 * H - 2}px;left:${i.c / i.n * 100}%;width:calc(${100 / i.n}% - 3px)" ${dados(i)}><span>${esc(i.t)}</span><i>${quando(i)}</i></button>`).join('')}</div>`).join('')}</div></div>`;
    agora(); const r = $('.ag-rola'); r.scrollTop = rolou && ant !== undefined ? ant : 7.5 * H; rolou = true;
  };
  const agora = () => { $$('.ag-agora').forEach(i => i.remove()); const c = $(`.ag-col[data-dia="${hoje()}"]`); if (!c) return; const d = new Date(), i = document.createElement('i'); i.className = 'ag-agora'; i.style.top = (d.getHours() + d.getMinutes() / 60) * H + 'px'; c.append(i); };

  const grupos = (mapa, ordem) => ordem.map(d => `<section><h2>${cabDia(d)}</h2><ul class="ag-ul">${mapa.get(d).map(linha).join('')}</ul></section>`).join('');
  const pintaLista = () => {
    if (busca) { const h = hoje(), m = itens(mais(h, -400), mais(h, 400), true); m.forEach((l, d) => { const f = l.filter(i => limpa(i.busca).includes(busca)); f.length ? m.set(d, f) : m.delete(d); }); const k = [...m.keys()].sort(), ord = [...k.filter(d => d >= h), ...k.filter(d => d < h).reverse()]; $('#ag-corpo').innerHTML = `<div class="ag-lista">${grupos(m, ord.slice(0, 60)) || '<p class="vazio">Nada encontrado com essa busca.</p>'}</div>`; return; }
    const m = itens(foco, mais(foco, alcance)), k = [...m.keys()].sort(); $('#ag-corpo').innerHTML = `<div class="ag-lista">${grupos(m, k) || '<p class="vazio">Nada marcado neste período.</p>'}<button type="button" class="bt leve" id="ag-alcance">Ver mais dias</button></div>`;
  };
  const titulo = () => { const d = P.dia(foco); if (busca) return 'Resultado da busca'; if (vista === 'mes') return `${maiu(MESES[d.getMonth()])} de ${d.getFullYear()}`; if (vista === 'lista') return foco === hoje() ? 'Próximos dias' : `A partir de ${P.curta(foco)}`; const a = P.dia(inicioSemana()), b = P.dia(mais(inicioSemana(), qtd() - 1)), M = x => MESES[x.getMonth()]; return a.getMonth() === b.getMonth() ? `${a.getDate()} a ${b.getDate()} de ${M(a)} de ${b.getFullYear()}` : `${a.getDate()} de ${M(a)} a ${b.getDate()} de ${M(b)} de ${b.getFullYear()}`; };
  const pinta = () => {
    if (arr?.ativo) return; const v = busca ? 'lista' : vista; $('#ag-titulo').textContent = titulo(); $$('#ag-vistas button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.v === v); if (b.dataset.v === 'semana') b.textContent = cel.matches ? '3 dias' : 'Semana'; });
    $('#ag-fontes').innerHTML = Object.entries(FONTES).map(([k, [n, c]]) => `<button type="button" data-fonte="${k}" aria-pressed="${!fora.has(k)}"><i style="background:${c}"></i>${n}</button>`).join('');
    ({ mes: pintaMes, semana: pintaSemana, lista: pintaLista })[v]();
  };
  const anda = n => { if (vista === 'mes') { const d = P.dia(foco); foco = iso(new Date(d.getFullYear(), d.getMonth() + n, 1)); dia = foco.slice(0, 7) === hoje().slice(0, 7) ? hoje() : foco; } else foco = mais(foco, n * (vista === 'lista' ? 30 : qtd())); pinta(); };

  /* ---------- novo e editar ---------- */
  const F = () => $('#ag-form').elements; let atual = null;
  const campos = () => { const f = F(), t = f.diaTodo.checked; $('#ag-horas').hidden = t; $('#ag-ate').hidden = !t; $('#ag-rep-ate').hidden = !f.repete.value; };
  const abre = (d, x, h) => {
    atual = x ? { x, oc: d } : null; const f = F(); $('#ag-form').reset(); $('#ag-erro').textContent = ''; $('#ag-form-t').textContent = x ? 'Editar compromisso' : 'Novo compromisso';
    f.tipo.innerHTML = Object.entries(TIPOS).map(([k, [n]]) => `<option value="${k}">${n}</option>`).join(''); f.repete.innerHTML = Object.entries(REPETE).map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
    const i = h ?? 14 * 60; f.dia.value = d; f.inicio.value = hhmm(i); f.fim.value = hhmm(Math.min(i + 60, 1439));
    if (x) { for (const k of ['titulo', 'tipo', 'local', 'notas', 'repete', 'repeteAte']) f[k].value = x[k] || (k === 'tipo' ? 'outro' : ''); f.diaTodo.checked = !!x.diaTodo; if (x.inicio) { f.inicio.value = x.inicio; f.fim.value = x.fim; } if (x.ate) f.ate.value = mais(d, entre(x.dia, x.ate)); }
    $('#ag-publico').hidden = !!x; $('#ag-excluir').hidden = !x; campos(); $('#ag-janela').showModal(); if (!x) f.titulo.focus();
  };
  const pergunta = (t, txt, ops) => new Promise(ok => { const d = $('#ag-qual'); let r = null; $('h2', d).textContent = t; $('p', d).textContent = txt; $('#ag-qual-b').innerHTML = ops.map(([k, n]) => `<button type="button" class="bt leve" data-r="${k}">${n}</button>`).join(''); $('#ag-qual-b').onclick = e => { const b = e.target.closest('[data-r]'); if (b) { r = b.dataset.r; d.close(); } }; d.onclose = () => ok(r); d.showModal(); });
  P.pergunta = pergunta;
  const salva = async e => {
    e.preventDefault(); const f = F(), v = k => f[k].value.trim(), erro = (t, c) => { $('#ag-erro').textContent = t; f[c].focus(); }, tudo = f.diaTodo.checked;
    if (!v('titulo')) return erro('Escreva o que é o compromisso.', 'titulo'); if (!v('dia')) return erro('Escolha o dia.', 'dia'); if (!tudo && (!v('inicio') || !v('fim'))) return erro('Preencha o horário.', 'inicio'); if (!tudo && v('fim') <= v('inicio')) return erro('O fim precisa ser depois do início.', 'fim'); if (tudo && v('ate') && v('ate') < v('dia')) return erro('O último dia precisa ser depois do primeiro.', 'ate'); if (v('repete') && v('repeteAte') && v('repeteAte') < v('dia')) return erro('A repetição termina antes de começar.', 'repeteAte');
    const d = { titulo: v('titulo'), tipo: v('tipo'), dia: v('dia'), diaTodo: tudo, ate: tudo && v('ate') > v('dia') ? v('ate') : '', inicio: tudo ? '' : v('inicio'), fim: tudo ? '' : v('fim'), local: v('local'), notas: v('notas'), repete: v('repete'), repeteAte: v('repete') ? v('repeteAte') : '' };
    let ops; const x = atual?.x;
    if (!x) ops = [{ col: 'agenda', id: Banco.novoId(), dados: { ...d, fora: [], criado: Date.now() } }];
    else if (!x.repete) ops = [{ col: 'agenda', id: x.id, dados: d }];
    else {
      const q = await pergunta('Este compromisso se repete', 'Onde aplicar a mudança?', [['um', 'Só neste dia'], ['todos', 'Em todos']]); if (!q) return;
      if (q === 'um') ops = [{ col: 'agenda', id: x.id, dados: { fora: [...(x.fora || []), atual.oc] } }, { col: 'agenda', id: Banco.novoId(), dados: { ...d, repete: '', repeteAte: '', fora: [], criado: Date.now() } }];
      else { const n = entre(atual.oc, d.dia); if (d.repete) { d.ate = d.ate ? mais(x.dia, n + entre(d.dia, d.ate)) : ''; d.dia = mais(x.dia, n); } ops = [{ col: 'agenda', id: x.id, dados: { ...d, fora: d.repete === x.repete ? (x.fora || []).map(i => mais(i, n)) : [] } }]; }
    }
    const b = $('#ag-form button[type=submit]'); b.disabled = true; if (await P.tenta(() => Banco.lote(ops), x ? 'Compromisso atualizado.' : 'Compromisso marcado.')) $('#ag-janela').close(); b.disabled = false;
  };
  const exclui = async () => {
    const { x, oc } = atual; let op;
    if (!x.repete) { if (!await P.confirma('Excluir este compromisso?', `"${x.titulo}" sai da agenda.`)) return; op = { col: 'agenda', id: x.id, apagar: true }; }
    else { const q = await pergunta('Este compromisso se repete', 'O que você quer excluir?', [['um', 'Só este dia'], ['frente', 'Este e os próximos'], ['todos', 'Todos']]); if (!q) return; op = q === 'todos' || (q === 'frente' && oc <= x.dia) ? { col: 'agenda', id: x.id, apagar: true } : { col: 'agenda', id: x.id, dados: q === 'um' ? { fora: [...(x.fora || []), oc] } : { repeteAte: mais(oc, -1) } }; }
    if (await P.tenta(() => Banco.lote([op]), 'Excluído da agenda.')) { $('#ag-janela').close(); $('#ag-ver').close(); }
  };

  /* ---------- ver ---------- */
  let visto = null;
  const ve = (k, id, oc) => {
    if (k === 'pr') return P.abreCartao(id); const x = (k === 'en' ? encontros : agenda).find(i => i.id === id); if (!x) return; visto = { k, x, oc }; const en = k === 'en', t = en ? ['Encontro', '#63adb0'] : TIPOS[x.tipo] || TIPOS.outro, l = [];
    l.push(['Quando', en ? `${x.datas.map(d => maiu(extenso(d))).join('<br>')}<br>${hora(x.inicio)} às ${hora(x.fim)}` : x.diaTodo ? (x.ate ? `De ${P.curta(oc)} a ${P.curta(mais(oc, entre(x.dia, x.ate)))}` : `${maiu(extenso(oc))}, dia inteiro`) : `${maiu(extenso(oc))}<br>${hora(x.inicio)} às ${hora(x.fim)}`]);
    if (x.local) l.push(['Onde', esc(x.local) + (en && x.endereco ? `<br>${esc(x.endereco)}` : '')]); if (!en && x.repete) l.push(['Repete', REPETE[x.repete] + (x.repeteAte ? `, até ${P.curta(x.repeteAte)}` : '')]); if (en) l.push(['Vagas', typeof x.vagas === 'number' ? (x.vagas <= 0 ? 'Esgotado' : x.vagas === 1 ? 'Resta 1' : `Restam ${x.vagas}`) : 'Sem controle']); if (en) { const i = P.inscritos.de(x.id); l.push(['Inscritos', `${i.ok} ${i.ok === 1 ? 'pessoa confirmada' : 'pessoas confirmadas'}${i.espera ? `, ${i.espera} aguardando pagamento` : ''}`]); } if (!en && x.notas) l.push(['Anotações', esc(x.notas).replace(/\n/g, '<br>')]);
    $('#ag-ver-s').textContent = en && x.status === 'rascunho' ? 'Encontro em rascunho' : t[0]; $('#ag-ver-s').style.background = t[1]; $('#ag-ver-t').textContent = x.titulo; $('#ag-ver-d').innerHTML = l.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    $('#ag-ver-n').hidden = !en; $('#ag-ver-b').innerHTML = `<button type="button" class="bt leve" data-a="ics">Lembrar no celular</button>${en ? '<button type="button" class="bt leve" data-a="inscritos">Ver inscritos</button><button type="button" class="bt leve" data-a="custos">Custos</button>' : ''}<button type="button" class="bt" data-a="editar">${en ? 'Editar encontro' : 'Editar'}</button>`; $('#ag-ver').showModal();
  };
  /* arquivo que o calendário do celular entende, com aviso um dia e uma hora antes */
  const ics = ({ k, x, oc }) => {
    const z = (d, h) => { const t = P.dia(d); t.setMinutes(min(h)); return t.toISOString().replace(/[-:]|\.\d+/g, ''); }, s = d => d.replace(/-/g, ''), t = v => String(v || '').replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n'), dobra = l => { const r = []; let a = '', n = 0; for (const c of l) { const p = new TextEncoder().encode(c).length; if (n + p > 73) { r.push(a); a = ' '; n = 1; } a += c; n += p; } return [...r, a].join('\r\n'); };
    const R = { semana: 'FREQ=WEEKLY', quinzena: 'FREQ=WEEKLY;INTERVAL=2', mes: 'FREQ=MONTHLY', ano: 'FREQ=YEARLY' }, alarme = g => ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${t(x.titulo)}`, `TRIGGER:${g}`, 'END:VALARM'], ds = k === 'en' ? x.datas : [x.repete ? x.dia : oc];
    const ev = ds.flatMap(d => ['BEGIN:VEVENT', `UID:${x.id}-${s(d)}@cerenaarte.com`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, ...(x.diaTodo ? [`DTSTART;VALUE=DATE:${s(d)}`, `DTEND;VALUE=DATE:${s(mais(x.ate ? mais(d, entre(x.dia, x.ate)) : d, 1))}`] : [`DTSTART:${z(d, x.inicio)}`, `DTEND:${z(d, x.fim)}`]), `SUMMARY:${t(x.titulo)}`, x.local ? `LOCATION:${t([x.local, k === 'en' ? x.endereco : ''].filter(Boolean).join(', '))}` : '', x.notas ? `DESCRIPTION:${t(x.notas)}` : '',
      ...(k === 'ag' && x.repete ? [`RRULE:${R[x.repete]}${x.repeteAte ? `;UNTIL=${x.diaTodo ? s(x.repeteAte) : z(x.repeteAte, '23:59')}` : ''}`, ...(x.fora || []).map(f => x.diaTodo ? `EXDATE;VALUE=DATE:${s(f)}` : `EXDATE:${z(f, x.inicio)}`)] : []), ...alarme('-P1D'), ...(x.diaTodo ? [] : alarme('-PT1H')), 'END:VEVENT']);
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Cerena Arte//Agenda//PT', ...ev, 'END:VCALENDAR'].filter(Boolean).map(dobra).join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' })); a.download = `${x.titulo.normalize('NFD').replace(/[^\w ]/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'compromisso'}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); P.aviso('Abra o arquivo baixado para colocar no calendário do celular.');
  };

  /* ---------- arrastar com o mouse para outro dia ou horário ---------- */
  let arr = null, soltou = 0;
  const alvo = (x, y) => document.elementsFromPoint(x, y).map(e => e.closest('[data-dia]')).find(Boolean);
  const comecaArraste = e => { const el = e.target.closest('.ev[data-movel]'); if (!el || e.button || e.pointerType !== 'mouse') return; const r = el.getBoundingClientRect(); arr = { el, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, h: r.height, k: el.dataset.k, id: el.dataset.id, de: el.dataset.d, hora: !!el.closest('[data-col]') }; };
  const move = e => { if (!arr) return; if (!arr.ativo) { if (Math.hypot(e.clientX - arr.x, e.clientY - arr.y) < 6) return; arr.ativo = true; const g = arr.g = arr.el.cloneNode(true); g.classList.add('ag-voa'); Object.assign(g.style, { left: 0, top: 0, width: arr.w + 'px', height: arr.h + 'px' }); document.body.append(g); arr.el.classList.add('saiu'); document.body.classList.add('ag-arrasta'); }
    arr.g.style.transform = `translate(${e.clientX - arr.dx}px,${e.clientY - arr.dy}px)`; const t = alvo(e.clientX, e.clientY); if (t !== arr.t) { arr.t?.classList.remove('pousa'); t?.classList.add('pousa'); arr.t = t; } };
  const larga = async (e, cancela) => { if (!arr) return; const a = arr; arr = null; if (!a.ativo) return; soltou = Date.now(); a.g.remove(); document.body.classList.remove('ag-arrasta'); a.t?.classList.remove('pousa'); a.el.classList.remove('saiu'); const t = !cancela && alvo(e.clientX, e.clientY); if (!t) return pinta();
    const n = entre(a.de, t.dataset.dia), x = agenda.find(i => i.id === a.id); let ok;
    if (a.k === 'pr') { if (n) ok = await P.tenta(() => Banco.salvar('quadro_cartoes', a.id, { prazo: t.dataset.dia }), `Prazo mudou para ${P.curta(t.dataset.dia)}.`); }
    else if (x) { const d = { dia: mais(x.dia, n) }; if (x.ate) d.ate = mais(x.ate, n); if (a.hora && t.dataset.col !== undefined) { const du = min(x.fim) - min(x.inicio), i = Math.max(0, Math.min(1439 - du, Math.round((e.clientY - a.dy - t.getBoundingClientRect().top) / H * 4) * 15)); d.inicio = hhmm(i); d.fim = hhmm(i + du); } if (n || (d.inicio && d.inicio !== x.inicio)) ok = await P.tenta(() => Banco.salvar('agenda', x.id, d), `Mudou para ${P.curta(d.dia)}${d.inicio || x.inicio ? ', ' + hora(d.inicio || x.inicio) : ''}.`); }
    if (!ok) pinta(); };

  const diaCheio = d => { $('#ag-cheio-t').innerHTML = cabDia(d); $('#ag-cheio-l').innerHTML = (itens(d, d).get(d) || []).map(linha).join('') || '<li class="ag-nada">Dia livre.</li>'; $('#ag-cheio-n').dataset.novo = d; $('#ag-cheio').showModal(); };

  P.abas.agenda = { aoAbrir() { if (vista === 'semana') rolou = false; pinta(); }, iniciar() {
    const ouve = (c, f) => P.ouvir(c, l => { f(l); if (!$('#aba-agenda').hidden) pinta(); }); ouve('agenda', l => agenda = l.filter(x => x.dia)); ouve('encontros', l => encontros = l.filter(x => x.datas?.length)); ouve('quadro_cartoes', l => cartoes = l);
    $('#ag-vistas').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; if (vista === 'mes' && b.dataset.v !== 'mes') foco = foco.slice(0, 7) === dia.slice(0, 7) ? dia : foco; if (b.dataset.v === 'lista' && foco < hoje() && foco.slice(0, 7) === hoje().slice(0, 7)) foco = hoje(); vista = b.dataset.v; dia = vista === 'mes' ? foco : dia; busca = $('#ag-busca').value = ''; rolou = false; alcance = 90; guarda('vista', vista); pinta(); };
    $('#ag-antes').onclick = () => anda(-1); $('#ag-depois').onclick = () => anda(1); $('#ag-hoje').onclick = () => { foco = dia = hoje(); rolou = false; pinta(); }; $('#ag-novo').onclick = () => abre(vista === 'mes' && cel.matches ? dia : hoje());
    $('#ag-fontes').onclick = e => { const k = e.target.closest('[data-fonte]')?.dataset.fonte; if (!k) return; fora.has(k) ? fora.delete(k) : fora.add(k); guarda('fora', [...fora]); pinta(); };
    $('#ag-busca').oninput = e => { busca = limpa(e.target.value.trim()); pinta(); };
    const c = $('#ag-corpo'), clica = e => { if (Date.now() - soltou < 80) return; const ev = e.target.closest('[data-id]'); if (ev) { $('#ag-cheio').close(); return ve(ev.dataset.k, ev.dataset.id, ev.dataset.oc); } const n = e.target.closest('[data-novo]'); if (n) { $('#ag-cheio').close(); return abre(n.dataset.novo); } if (e.target.closest('#ag-alcance')) { alcance += 90; return pinta(); } const d = e.target.closest('[data-dia]'); if (!d) return;
      if (vista === 'mes') { if (cel.matches) { dia = d.dataset.dia; if (dia.slice(0, 7) !== foco.slice(0, 7)) foco = dia; pinta(); $(`[data-abre="${dia}"]`, c)?.focus({ preventScroll: true }); return; } if (e.target.closest('[data-abre]')) return diaCheio(d.dataset.dia); return abre(d.dataset.dia); }
      if (d.dataset.col !== undefined) { const m = Math.floor((e.clientY - d.getBoundingClientRect().top) / H * 2) * 30; return abre(d.dataset.dia, null, m); } abre(d.dataset.dia); };
    c.onclick = clica; $('#ag-cheio').addEventListener('click', e => { if (e.target.closest('[data-id],[data-novo]')) clica(e); });
    c.addEventListener('pointerdown', comecaArraste); addEventListener('pointermove', move); addEventListener('pointerup', e => larga(e)); addEventListener('pointercancel', e => larga(e, true)); addEventListener('keydown', e => { if (e.key === 'Escape' && arr?.ativo) larga(e, true); }); c.addEventListener('dragstart', e => e.preventDefault());
    /* no celular, deslizar para o lado muda o mês */
    let t0 = null; c.addEventListener('touchstart', e => t0 = e.touches.length === 1 && e.target.closest('.ag-mes,.ag-semana') ? [e.touches[0].clientX, e.touches[0].clientY] : null, { passive: true }); c.addEventListener('touchend', e => { if (!t0) return; const x = e.changedTouches[0].clientX - t0[0], y = e.changedTouches[0].clientY - t0[1]; t0 = null; if (Math.abs(x) > 60 && Math.abs(x) > Math.abs(y) * 1.8) { soltou = Date.now(); anda(x < 0 ? 1 : -1); } }, { passive: true });
    const f = F(); $('#ag-form').onsubmit = salva; $('#ag-excluir').onclick = exclui; f.diaTodo.onchange = f.repete.onchange = campos; let antes = ''; f.inicio.onfocus = () => antes = f.inicio.value; f.inicio.onchange = () => { if (antes && f.inicio.value && f.fim.value) { const du = min(f.fim.value) - min(antes); if (du > 0) f.fim.value = hhmm(Math.min(1439, min(f.inicio.value) + du)); } antes = f.inicio.value; };
    $('#ag-publico button').onclick = () => { const d = f.dia.value; $('#ag-janela').close(); P.novoEncontro(d); };
    $('#ag-ver-b').onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a, v = visto; if (!a) return; if (a === 'ics') return ics(v); $('#ag-ver').close(); if (a === 'custos') return P.custosDo(v.x); if (a === 'inscritos') return P.abreInscritos(v.x.id); v.k === 'en' ? P.abreEncontro(v.x.id) : abre(v.oc, v.x); };
    cel.addEventListener('change', () => { rolou = false; if (!$('#aba-agenda').hidden) pinta(); }); let ult = hoje(); setInterval(() => { if ($('#aba-agenda').hidden) return; if (hoje() !== ult) { ult = hoje(); pinta(); } else agora(); }, 60000);
  } };
})();
