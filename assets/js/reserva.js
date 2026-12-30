(async () => {
  const { $, $$, esc, quando, semana, horario, real, wa, futuros, esgotado } = CerenaUtil, C = CERENA;
  const pronto = () => { const r = $('.reserva'); if (r) r.style.visibility = ''; };
  try { await CerenaConteudo.encontros(); } catch { $('#conteudo').innerHTML = `<section class="aviso"><h1>Não deu para carregar sua reserva</h1><p>Confira sua conexão e atualize a página.</p></section>`; return; }
  const par = new URLSearchParams(location.search), e = futuros().find(x => x.id === par.get('e')), m = $('#conteudo');
  const op = e?.opcoes[parseInt(par.get('o')) || 0];
  if (!e || !op || esgotado(e)) { m.innerHTML = `<section class="aviso"><h1>Não encontramos essa reserva</h1><p>Escolha um encontro para começar.</p><a class="botao" href="index.html#encontros">Ver encontros</a></section>`; return; }
  const total = op.preco, dupla = op.pessoas > 1;
  const sorteia = () => 'CER' + [...crypto.getRandomValues(new Uint8Array(5))].map(n => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[n % 31]).join('');
  /* a inscrição vai para o painel assim que a pessoa avança. Se falhar, tenta de novo nas próximas etapas e a reserva segue pelo WhatsApp */
  let cod = '', insc = null; const CH = 'cerena-reserva';
  const inscreve = async () => { if (!insc || insc.salvo) return; const i = insc; try { await CerenaConteudo.inscrever(i.cod, i.d); i.salvo = true; try { sessionStorage.setItem(CH, JSON.stringify(i)); } catch {} } catch (x) { console.warn('Inscrição não gravada:', x.message); } };
  const prepara = d => { const sig = JSON.stringify(d); let a = insc; try { a ||= JSON.parse(sessionStorage.getItem(CH)); } catch {} if (a && a.sig === sig) insc = a; else insc = { cod: sorteia(), sig, d: a && a.salvo && a.d.encontro === d.encontro ? { ...d, substitui: a.cod } : d, salvo: false }; cod = insc.cod; inscreve(); };
  $('#resumo').innerHTML = `<img src="${esc(e.foto)}" alt=""><div><h2>${esc(e.titulo)}</h2><p>${quando(e)}<br>${semana(e)}, ${horario(e)}<br>${esc(e.local)}</p><p class="total"><span>${esc(op.nome)}</span><strong>${real(total)}</strong></p><a href="encontro.html?e=${e.id}">Alterar</a></div>`;
  const etapa = n => { $$('.etapa').forEach((s, i) => s.hidden = i !== n); $$('.passos li').forEach((l, i) => { l.classList.toggle('feito', i < n); i === n ? l.setAttribute('aria-current', 'step') : l.removeAttribute('aria-current'); }); if (n) { $$('.etapa')[n].querySelector('h1').focus(); scrollTo({ top: 0, behavior: 'instant' }); } };
  const f = $('#dados'), fone = f.whatsapp;
  $('#campo-dupla').hidden = !dupla; if (op.pessoas > 2) f.dupla.placeholder = 'Nomes completos, separados por vírgula'; $('#campo-datas').hidden = e.datas.length < 2; $('#texto-datas').textContent = `Posso participar dos ${e.datas.length} encontros, em ${quando(e)}.`;
  try { const s = JSON.parse(sessionStorage.getItem('cerena-dados')); if (s) { f.nome.value = s.nome; fone.value = s.fone; } } catch {}
  fone.addEventListener('input', () => { let d = fone.value.replace(/\D/g, ''); if (d.length > 11 && d.startsWith('55')) d = d.slice(2); d = d.slice(0, 11); fone.value = d.length > 6 ? `(${d.slice(0, 2)}) ${d.slice(2, d.length > 10 ? 7 : 6)}-${d.slice(d.length > 10 ? 7 : 6)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d; });
  const erro = (campo, msg) => { const p = $(`#erro-${campo.name}`); p.textContent = msg; msg ? campo.setAttribute('aria-invalid', 'true') : campo.removeAttribute('aria-invalid'); return !msg; };
  f.addEventListener('submit', ev => { ev.preventDefault();
    const curto = c => c.value.trim().split(/\s+/).length < 2;
    const ok = [erro(f.nome, curto(f.nome) ? 'Escreva seu nome e sobrenome.' : ''), erro(f.dupla, dupla && curto(f.dupla) ? 'Escreva o nome e o sobrenome de quem vem com você.' : ''), erro(f.datas, e.datas.length > 1 && !f.datas.checked ? 'Confirme que você pode ir em todas as datas.' : ''), erro(fone, fone.value.replace(/\D/g, '').length < 10 ? 'Confira o número, com DDD.' : ''), erro(f.aceite, f.aceite.checked ? '' : 'Para continuar, é preciso aceitar as políticas.')];
    if (ok.includes(false)) { f.querySelector('[aria-invalid]').focus(); return; }
    const nome = f.nome.value.trim(); try { sessionStorage.setItem('cerena-dados', JSON.stringify({ nome, fone: fone.value })); } catch {}
    prepara({ encontro: e.id, opcao: op.nome, pessoas: op.pessoas, valor: Math.round(total * 100), nome: nome.slice(0, 120), dupla: dupla ? f.dupla.value.trim().slice(0, 200) : '', fone: fone.value, aceite: true, status: 'pendente', origem: 'site' });
    const cc = pixCopiaECola({ ...C.pix, valor: total, txid: cod });
    $('#pix-valor').textContent = real(total); $('#pix-chave').textContent = C.pix.chaveVisivel; $('#pix-cc').value = cc;
    const qr = qrcode(0, 'M'); qr.addData(cc); qr.make(); $('#qr').innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
    $('#enviar').href = wa(`Oi, Amanda! Fiz uma reserva pelo site.\n\nEncontro: ${e.titulo}\n${e.datas.length > 1 ? 'Datas' : 'Data'}: ${quando(e)}, ${horario(e)}\nOpção: ${op.nome}\nTotal: ${real(total)}\nNome: ${nome}${dupla ? `\nVem comigo: ${f.dupla.value.trim()}` : ''}\nWhatsApp: ${fone.value}\nCódigo: ${cod}\n\nVou enviar o comprovante do Pix aqui em seguida.`);
    $('#codigo').textContent = cod; etapa(1); });
  $('#copiar').onclick = async () => { const t = $('#pix-cc'); let ok = true; try { await navigator.clipboard.writeText(t.value); } catch { t.select(); ok = document.execCommand('copy'); } $('#copiado').textContent = ok ? 'Código copiado. Agora é só colar no app do seu banco.' : 'Selecione o código acima e copie.'; };
  $('#paguei').onclick = () => { inscreve(); etapa(2); }; $('#enviar').addEventListener('click', inscreve); $$('[data-volta]').forEach(b => b.onclick = () => etapa(+b.dataset.volta)); etapa(0); pronto();
})();
