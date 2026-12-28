/* ABAS MOMENTOS (mosaico) E CARROSSEL (porta polaroid) */
(() => {
  const P = Painel, { $, $$, esc, src } = P;
  const TAM = { '': 'Normal', g: 'Grande', v: 'Em pé', h: 'Deitada' }; let fotos = [], atual = null, pendente = false;
  const pinta = () => { if (P.arrastando()) { pendente = true; return; } pendente = false;
    $('#mu-grade').innerHTML = fotos.map(f => `<li class="mu t-${f.tamanho || 'n'}" data-id="${f.id}" data-ordem="${f.ordem}"><img src="${esc(src(f.foto))}" alt="${esc(f.legenda)}" loading="lazy" draggable="false"><button type="button" class="mu-edita" aria-label="Editar foto: ${esc(f.legenda || 'sem legenda')}">Editar</button></li>`).join(''); $('#mu-vazio').hidden = !!fotos.length; $('#mu-conta').textContent = fotos.length === 1 ? '1 foto' : `${fotos.length} fotos`; };
  const abre = f => { atual = f; const d = $('#mu-janela'); $('img', d).src = src(f.foto); $('#mu-legenda').value = f.legenda || ''; $$('[name=mu-tam]', d).forEach(r => r.checked = r.value === (f.tamanho || '')); const i = fotos.findIndex(x => x.id === f.id); $('#mu-antes').disabled = i <= 0; $('#mu-depois').disabled = i >= fotos.length - 1; if (!d.open) d.showModal(); };
  const pula = async p => { const i = fotos.findIndex(x => x.id === atual.id), j = i + p, v = fotos[j]; if (!v) return; const w = fotos[j + p]; const o = w ? (v.ordem + w.ordem) / 2 : v.ordem + p * 1000; if (await P.tenta(() => Banco.salvar('mural', atual.id, { ordem: o }))) setTimeout(() => abre(fotos.find(x => x.id === atual.id)), 60); };
  P.aoTerminarArraste = () => { if (pendente) pinta(); P.quadroPendente?.(); };

  P.abas.momentos = { iniciar() {
    P.ouvir('mural', l => { fotos = l.sort((a, b) => a.ordem - b.ordem); pinta(); });
    $('#mu-enviar').onchange = async v => { const l = [...v.target.files]; v.target.value = ''; const b = $('#mu-enviar').closest('label'); b.classList.add('ocupado'); let ok = 0, o = fotos.length ? fotos[fotos.length - 1].ordem : 0;
      for (const [i, a] of l.entries()) { P.aviso(l.length > 1 ? `Enviando foto ${i + 1} de ${l.length}` : 'Enviando a foto'); o += 1000; if (await P.tenta(async () => Banco.salvar('mural', null, { foto: await P.foto(a, 1000, 230 * 1024), legenda: '', tamanho: '', ordem: o }))) ok++; else break; }
      b.classList.remove('ocupado'); if (ok === l.length && ok) P.aviso(ok === 1 ? 'Foto publicada no mosaico.' : `${ok} fotos publicadas no mosaico.`); };
    $('#mu-grade').addEventListener('click', v => { const li = v.target.closest('.mu'); if (li) abre(fotos.find(f => f.id === li.dataset.id)); });
    P.arrasta({ raiz: $('#mu-grade'), item: '.mu', modo: 'grade', area: s => s.closest('#mu-grade'), aoSoltar: el => P.tenta(() => Banco.salvar('mural', el.dataset.id, { ordem: P.ordemEntre(el) }), 'Ordem salva.') });
    $('#mu-form').onsubmit = async v => { v.preventDefault(); if (await P.tenta(() => Banco.salvar('mural', atual.id, { legenda: $('#mu-legenda').value.trim(), tamanho: $('[name=mu-tam]:checked').value }), 'Foto atualizada.')) $('#mu-janela').close(); };
    $('#mu-trocar').onchange = async v => { const a = v.target.files[0]; v.target.value = ''; if (!a) return; const u = await P.tenta(() => P.foto(a, 1000, 230 * 1024)); if (u && await P.tenta(() => Banco.salvar('mural', atual.id, { foto: u }), 'Foto trocada.')) $('img', $('#mu-janela')).src = u; };
    $('#mu-excluir').onclick = async () => { if (await P.confirma('Excluir esta foto?', 'Ela sai do mosaico e é apagada de vez.')) { if (await P.tenta(() => Banco.apagar('mural', atual.id), 'Foto excluída.')) $('#mu-janela').close(); } };
    $('#mu-antes').onclick = () => pula(-1); $('#mu-depois').onclick = () => pula(1);
  } };

  let car = [];
  P.abas.carrossel = { iniciar() {
    const T = 3, cx = $('#car-lista');
    P.ouvir('carrossel', l => { car = l.sort((a, b) => a.ordem - b.ordem);
      cx.innerHTML = Array.from({ length: T }, (_, i) => { const f = car.find(x => x.id === 'foto' + (i + 1)) || {}; return { ...f, i }; }).sort((a, b) => (a.ordem ?? 9 + a.i) - (b.ordem ?? 9 + b.i)).map((f, k, l) => `<li class="car" data-id="foto${f.i + 1}"><div class="polaroid">${f.foto ? `<img src="${esc(src(f.foto))}" alt="Foto ${k + 1} do carrossel">` : '<span>Sem foto</span>'}</div><h3>Foto ${k + 1}</h3><div class="car-acoes"><label class="bt">${f.foto ? 'Trocar' : 'Escolher'}<input type="file" accept="image/*"></label>${f.foto && k ? '<button type="button" class="bt leve" data-p="-1">Mostrar antes</button>' : ''}${f.foto && k < l.length - 1 && l[k + 1].foto ? '<button type="button" class="bt leve" data-p="1">Mostrar depois</button>' : ''}${f.foto && car.length > 1 ? '<button type="button" class="bt perigo" data-x>Tirar</button>' : ''}</div></li>`).join(''); });
    cx.onchange = async v => { const id = v.target.closest('.car').dataset.id, a = v.target.files[0]; v.target.value = ''; if (!a) return; const u = await P.tenta(() => P.recorta(a).then(r => r || { nada: 1 })); if (!u || u.nada) return; const t = car.find(c => c.id === id); P.tenta(() => Banco.salvar('carrossel', id, { foto: u, ordem: t ? t.ordem : (car.length ? car[car.length - 1].ordem : 0) + 1 }), 'Carrossel atualizado no site.'); };
    cx.onclick = async v => { const b = v.target.closest('button'); if (!b) return; const id = b.closest('.car').dataset.id, i = car.findIndex(c => c.id === id); if (b.dataset.p) { const o = car[i + +b.dataset.p]; P.tenta(() => Banco.lote([{ col: 'carrossel', id, dados: { ordem: o.ordem } }, { col: 'carrossel', id: o.id, dados: { ordem: car[i].ordem } }]), 'Ordem salva.'); } else if (await P.confirma('Tirar esta foto?', 'O carrossel passa a mostrar só as outras.', 'Tirar foto')) P.tenta(() => Banco.apagar('carrossel', id), 'Foto retirada.'); };
  } };
})();
