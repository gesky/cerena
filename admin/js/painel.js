/* PAINEL: login, abas e ferramentas usadas por todas as telas */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const src = u => !u ? '' : /^(data:|https?:|blob:|\/)/.test(u) ? u : '../' + u;
  const P = window.Painel = { $, $$, esc, src, abas: {} };

  /* ---------- avisos e confirmação ---------- */
  let tAviso; P.aviso = (texto, erro) => { const a = $('#aviso'); a.textContent = texto; a.className = 'aviso visivel' + (erro ? ' erro' : ''); clearTimeout(tAviso); tAviso = setTimeout(() => a.className = 'aviso', erro ? 7000 : 3200); };
  P.tenta = async (f, ok) => { try { const r = await f(); if (ok) P.aviso(ok); return r ?? true; } catch (e) { console.error(e); P.aviso(e.message, true); return false; } };
  P.confirma = (titulo, texto, botao = 'Excluir') => new Promise(ok => { const d = $('#confirma'); $('h2', d).textContent = titulo; $('p', d).textContent = texto; $('.sim', d).textContent = botao; let r = false; $('.sim', d).onclick = () => { r = true; d.close(); }; $('.nao', d).onclick = () => d.close(); d.onclose = () => ok(r); d.showModal(); });
  /* fecha janela clicando fora ou no X */
  document.addEventListener('click', e => { const b = e.target.closest('[data-fecha]'); if (b) b.closest('dialog').dispatchEvent(new Event('cancel', { cancelable: true })) && b.closest('dialog').close(); });
  let descida = null; document.addEventListener('pointerdown', e => descida = e.target); document.addEventListener('click', e => { if (e.target.tagName === 'DIALOG' && descida === e.target && e.target.dataset.fora !== 'nao') { if (e.target.dispatchEvent(new Event('cancel', { cancelable: true }))) e.target.close(); } });

  /* ---------- imagens: reduz e converte para WebP ---------- */
  const abre = arq => new Promise((ok, no) => { const u = URL.createObjectURL(arq), i = new Image(); i.onload = () => { URL.revokeObjectURL(u); ok(i); }; i.onerror = () => { URL.revokeObjectURL(u); no(new Error('Não consegui abrir essa foto. Use JPG, PNG ou WebP. Fotos HEIC do iPhone precisam ser convertidas antes.')); }; i.src = u; });
  const comprime = (tela, max) => { for (const q of [.82, .74, .64, .54, .42]) { let u = tela.toDataURL('image/webp', q); if (!u.startsWith('data:image/webp')) u = tela.toDataURL('image/jpeg', q); if (u.length <= max) return u; } throw new Error('A foto continuou pesada demais. Tente outra imagem.'); };
  P.foto = async (arq, lado = 1000, max = 260 * 1024) => { const i = await abre(arq), k = Math.min(1, lado / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); return comprime(c, max); };
  /* recorte quadrado, para o porta polaroid */
  P.recorta = async arq => {
    const im = await abre(arq), d = $('#recorte'), t = $('canvas', d), z = $('input', d), x = t.getContext('2d'), L = t.width; let cx = im.naturalWidth / 2, cy = im.naturalHeight / 2; const base = Math.min(im.naturalWidth, im.naturalHeight); z.value = 1;
    const pinta = () => { const l = base / z.value; cx = Math.max(l / 2, Math.min(im.naturalWidth - l / 2, cx)); cy = Math.max(l / 2, Math.min(im.naturalHeight - l / 2, cy)); x.imageSmoothingQuality = 'high'; x.drawImage(im, cx - l / 2, cy - l / 2, l, l, 0, 0, L, L); };
    let p = null; t.onpointerdown = e => { p = [e.clientX, e.clientY]; t.setPointerCapture(e.pointerId); }; t.onpointermove = e => { if (!p) return; const k = base / z.value / t.clientWidth; cx -= (e.clientX - p[0]) * k; cy -= (e.clientY - p[1]) * k; p = [e.clientX, e.clientY]; pinta(); }; t.onpointerup = t.onpointercancel = () => p = null;
    t.onkeydown = e => { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (m) { e.preventDefault(); cx += m[0] * base * .03; cy += m[1] * base * .03; pinta(); } };
    z.oninput = pinta; pinta(); d.showModal();
    return new Promise((ok, no) => { let r = null; $('.usar', d).onclick = () => { try { r = comprime(t, 170 * 1024); d.close(); } catch (e) { P.aviso(e.message, true); } }; d.onclose = () => ok(r); });
  };

  /* ---------- arrastar e soltar (mouse, dedo e caneta) ---------- */
  P.arrasta = ({ raiz, item, area, alca, modo = 'vertical', rolagem, aoSoltar }) => {
    let a = null;
    const comeca = e => { const r = a.el.getBoundingClientRect(); a.ativo = true; a.dx = a.x - r.left; a.dy = a.y - r.top; const g = a.fantasma = a.el.cloneNode(true); g.removeAttribute('id'); g.classList.add('fantasma'); a.casa = a.el.closest('dialog') || document.body; Object.assign(g.style, { width: r.width + 'px', height: r.height + 'px' }); a.casa.append(g); a.el.classList.add('vaga'); document.body.classList.add('arrastando'); getSelection()?.removeAllRanges(); navigator.vibrate?.(12); a.origem = [a.el.parentElement, a.el.nextElementSibling]; move(a.x, a.y); gira(); };
    const move = (x, y) => { a.x = x; a.y = y; a.fantasma.style.transform = `translate(${x - a.dx}px,${y - a.dy}px) rotate(${modo === 'grade' ? 1 : 2}deg)`;
      const sob = document.elementFromPoint(x, y), z = sob && area(sob, x); if (!z) return; const its = $$(item, z).filter(i => i !== a.el && i.offsetParent !== null);
      if (modo === 'grade') { const t = sob.closest(item); if (!t || t === a.el) return; const antes = a.el.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING; if (a.trocou === t && performance.now() - a.quando < 260) return; a.trocou = t; a.quando = performance.now(); z.insertBefore(a.el, antes ? t.nextSibling : t); return; }
      const prox = its.find(i => { const r = i.getBoundingClientRect(); return modo === 'horizontal' ? x < r.left + r.width / 2 : y < r.top + r.height / 2; });
      if (prox) { if (a.el.nextElementSibling !== prox) z.insertBefore(a.el, prox); } else if (its.length) { const u = its[its.length - 1]; if (u.nextElementSibling !== a.el) u.after(a.el); } else if (a.el.parentElement !== z) z.append(a.el); };
    const gira = () => { if (!a?.ativo) return; const b = 56, v = 13; const h = rolagem?.(); if (h) { const r = h.getBoundingClientRect(); if (a.x < r.left + b) h.scrollLeft -= v; else if (a.x > r.right - b) h.scrollLeft += v; } const c = document.elementFromPoint(a.x, a.y)?.closest('.rola-y'); if (c) { const r = c.getBoundingClientRect(); if (a.y < r.top + b) c.scrollTop -= v; else if (a.y > r.bottom - b) c.scrollTop += v; } else if (modo === 'grade') { if (a.y < b + 60) scrollBy(0, -v); else if (a.y > innerHeight - b - 60) scrollBy(0, v); } requestAnimationFrame(gira); };
    const fim = cancela => { if (!a) return; clearTimeout(a.tempo); const { el, ativo, fantasma, origem } = a; a = null; if (!ativo) return; fantasma.remove(); el.classList.remove('vaga'); document.body.classList.remove('arrastando'); raiz.dataset.arrastou = Date.now(); if (cancela) origem[0].insertBefore(el, origem[1]); else if (el.parentElement !== origem[0] || el.nextElementSibling !== origem[1]) aoSoltar(el); P.aoTerminarArraste?.(); };
    raiz.addEventListener('pointerdown', e => { if (a || e.button) return; const el = e.target.closest(item); if (!el || !raiz.contains(el) || (alca && !e.target.closest(alca)) || e.target.closest('button:not(.pega),a,input,select,textarea')) return; a = { el, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, id: e.pointerId, toque: e.pointerType !== 'mouse' }; if (a.toque) a.tempo = setTimeout(comeca, 260); });
    addEventListener('pointermove', e => { if (!a || e.pointerId !== a.id) return; const d = Math.hypot(e.clientX - a.x0, e.clientY - a.y0); if (!a.ativo) { a.x = e.clientX; a.y = e.clientY; if (a.toque) { if (d > 9) { clearTimeout(a.tempo); a = null; } } else if (d > 5) comeca(); return; } move(e.clientX, e.clientY); });
    addEventListener('pointerup', e => { if (a && e.pointerId === a.id) fim(false); }); addEventListener('pointercancel', e => { if (a && e.pointerId === a.id) fim(true); });
    raiz.addEventListener('touchmove', e => { if (a?.ativo) e.preventDefault(); }, { passive: false });
    raiz.addEventListener('contextmenu', e => { if (a) e.preventDefault(); }); raiz.addEventListener('dragstart', e => e.preventDefault());
    raiz.addEventListener('click', e => { if (Date.now() - (raiz.dataset.arrastou || 0) < 80) { e.stopPropagation(); e.preventDefault(); } }, true);
    addEventListener('keydown', e => { if (e.key === 'Escape' && a?.ativo) fim(true); });
  };
  P.arrastando = () => document.body.classList.contains('arrastando');
  /* número de ordem entre dois vizinhos: mover um item grava só ele */
  P.ordemEntre = (el, attr = 'ordem') => { const v = e => e && e.dataset[attr] !== undefined ? +e.dataset[attr] : null, a = v(el.previousElementSibling), b = v(el.nextElementSibling); return a === null ? (b === null ? 1000 : b - 1000) : b === null ? a + 1000 : (a + b) / 2; };

  /* ---------- datas ---------- */
  const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  P.dia = iso => { const [a, m, d] = iso.split('-').map(Number); return new Date(a, m - 1, d); };
  P.curta = iso => { const d = P.dia(iso), h = new Date(); return `${d.getDate()} ${MES[d.getMonth()]}${d.getFullYear() !== h.getFullYear() ? ' ' + d.getFullYear() : ''}`; };
  P.real = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: v % 1 ? 2 : 0 });

  /* ---------- login e abas ---------- */
  const telas = ['carregando', 'login', 'negado', 'app'], tela = n => telas.forEach(t => $('#tela-' + t).hidden = t !== n);
  const aba = () => { const h = location.hash.slice(1), n = P.abas[h] && $('#aba-' + h) ? h : 'agenda'; $$('.menu a').forEach(a => a.getAttribute('href') === '#' + n ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); $$('.aba').forEach(s => s.hidden = s.id !== 'aba-' + n); document.body.dataset.aba = n; scrollTo(0, 0); P.abas[n].aoAbrir?.(); };
  let ligou = false;
  P.ouvir = (col, f) => Banco.ouvir(col, f, e => P.aviso(e.message, true));

  addEventListener('DOMContentLoaded', () => {
    if (!Banco.nuvem) { document.body.classList.add('teste'); $('#campos-login').hidden = $('#esqueci').hidden = true; $('#entrar').textContent = 'Entrar no modo de teste'; $('#nota-teste').hidden = false; }
    Banco.aoMudarUsuario(async u => {
      if (!u) { tela('login'); if (ligou) location.reload(); return; }
      tela('carregando');
      try { const novo = await Banco.preparar(); if (!ligou) { ligou = true; Object.values(P.abas).forEach(a => a.iniciar()); addEventListener('hashchange', aba); } tela('app'); aba(); if (novo) P.aviso('Tudo pronto. Copiei para cá o que já estava no site.'); }
      catch (e) { console.error(e); $('#negado-motivo').textContent = e.message; tela('negado'); }
    });
    $('#form-login').onsubmit = async e => { e.preventDefault(); const b = $('#entrar'), m = $('#erro-login'); m.textContent = ''; b.disabled = true; try { await Banco.entrar($('#email').value.trim(), $('#senha').value); } catch (x) { m.textContent = x.message; } b.disabled = false; };
    $('#esqueci').onclick = async () => { const m = $('#erro-login'), v = $('#email').value.trim(); if (!v) { m.textContent = 'Escreva seu e-mail acima e toque de novo.'; $('#email').focus(); return; } try { await Banco.trocarSenha(v); m.textContent = 'Se o e-mail estiver certo, o link para trocar a senha chega em instantes.'; } catch (x) { m.textContent = x.message; } };
    $('#bt-mais').onclick = () => $('#mais-j').showModal(); $$('.mais-lista a').forEach(a => a.addEventListener('click', () => $('#mais-j').close()));
    $$('.sair').forEach(b => b.onclick = () => Banco.sair());
  });
})();
