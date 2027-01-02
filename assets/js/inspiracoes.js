/* PÁGINA DE INSPIRAÇÕES. Para trocar as ideias: coloque as fotos em assets/img/inspiracoes e mude a lista abaixo.
   Cada categoria usa as fotos <id>-1.webp, <id>-2.webp e assim por diante, até a quantidade indicada. */
(() => {
  const IDEIAS = [
    { id: 'porta-joias', nome: 'Porta-joias', fotos: 6, cor: '#d37f9b', destaque: '#eacb80' },
    { id: 'parede', nome: 'Decoração de parede', fotos: 6, cor: '#63adb0', destaque: '#eacb80' },
    { id: 'incensario', nome: 'Incensário', fotos: 6, cor: '#eacb80', destaque: '#ecc9d2' },
    { id: 'ima', nome: 'Ímã de geladeira', fotos: 6, cor: '#cfe3a0', destaque: '#ecc9d2' },
    { id: 'folhagens', nome: 'Folhagens', fotos: 6, cor: '#ecc9d2', destaque: '#cfe3a0' },
    { id: 'polaroid', nome: 'Porta polaroid', fotos: 6, cor: '#63adb0', destaque: '#eacb80' }
  ];
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], src = (c, n) => `../assets/img/inspiracoes/${c.id}-${n}.webp`;
  const ESTRELA = '<svg viewBox="0 0 312 348" aria-hidden="true"><path d="M235 35Q206 100 178 163Q238 165 298 170Q243 188 188 205Q194 258 198 310Q174 268 149 225Q109 272 68 317Q94 265 118 213Q66 210 15 206Q64 194 113 180Q99 129 83 78Q112 121 142 163Q189 98 235 35Z" fill="none" stroke="#473221" stroke-width="18" stroke-linejoin="round"/></svg>';
  $('#in-ir').innerHTML = IDEIAS.map(c => `<a href="#${c.id}" style="--c:${c.cor}">${c.nome}</a>`).join('');
  $('#in-lista').innerHTML = IDEIAS.map((c, k) => `<section class="in-cat curto" id="${c.id}" style="--c:${c.cor};--m:${c.destaque}"><div><div class="in-cab"><h2><span>${c.nome}</span></h2>${ESTRELA}</div><div class="in-quadro"><svg aria-hidden="true"><path fill="#f6efe1" stroke="#473221" stroke-linejoin="round"/></svg><div class="in-fotos">${Array.from({ length: c.fotos }, (_, i) => `<button type="button" data-c="${k}" data-n="${i + 1}" aria-label="Ampliar ${c.nome}, ideia ${i + 1} de ${c.fotos}"><img src="${src(c, i + 1)}" alt="" width="433" height="403" ${k ? 'loading="lazy"' : ''} decoding="async"></button>`).join('')}</div></div></div></section>`).join('');

  /* borda ondulada, redesenhada para o tamanho de cada tela */
  const onda = (w, h) => { const peq = w < 620, amp = peq ? 4.5 : 8, lam = peq ? 31 : 56, r = peq ? 22 : 40, m = amp + 2, p = [], x = m, y = m, W = w - 2 * m, H = h - 2 * m, d = 2;
    const reta = (x1, y1, x2, y2) => { const L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.floor(L / d)), nx = (y2 - y1) / L, ny = -(x2 - x1) / L; for (let i = 0; i < n; i++) p.push([x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, nx, ny]); }, canto = (cx, cy, a0) => { const n = Math.floor(r * Math.PI / 2 / d); for (let i = 0; i < n; i++) { const t = (a0 + 90 * i / n) * Math.PI / 180; p.push([cx + r * Math.cos(t), cy + r * Math.sin(t), Math.cos(t), Math.sin(t)]); } };
    reta(x + r, y, x + W - r, y); canto(x + W - r, y + r, -90); reta(x + W, y + r, x + W, y + H - r); canto(x + W - r, y + H - r, 0); reta(x + W - r, y + H, x + r, y + H); canto(x + r, y + H - r, 90); reta(x, y + H - r, x, y + r); canto(x + r, y + r, 180);
    const T = p.length, k = Math.round(T * d / lam); return [p.map(([a, b, nx, ny], i) => { const f = 2 * Math.PI * i / T, v = amp * Math.sin(k * f) * (1 + .16 * Math.sin(3 * f + 1)) * .86; return `${i ? 'L' : 'M'}${(a + nx * v).toFixed(1)} ${(b + ny * v).toFixed(1)}`; }).join('') + 'Z', peq ? 2.2 : 3]; };
  const desenha = q => { const { width: w, height: h } = q.getBoundingClientRect(); if (!w || !h) return; const s = $('svg', q), [d, t] = onda(w, h); s.setAttribute('viewBox', `0 0 ${w} ${h}`); const c = $('path', s); c.setAttribute('d', d); c.setAttribute('stroke-width', t); q.classList.add('pronto'); };
  const ro = new ResizeObserver(l => l.forEach(e => desenha(e.target))); $$('.in-quadro').forEach(q => ro.observe(q));
  if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());

  /* foto ampliada: cresce a partir da miniatura, desliza entre as ideias e volta para o lugar ao fechar */
  const V = $('#in-ver'), F = $('#in-foto'), calma = matchMedia('(prefers-reduced-motion: reduce)'); let c = 0, n = 1, saindo = false, mini = null;
  const MOLA = 'cubic-bezier(.3,1.35,.5,1)', SUAVE = 'cubic-bezier(.4,0,.2,1)';
  const anima = (el, q, o) => calma.matches || !el.animate ? null : el.animate(q, { fill: 'both', ...o });
  const esconde = b => { if (mini) mini.style.visibility = ''; mini = b ? $('img', b) : null; if (mini) mini.style.visibility = 'hidden'; };
  const atual = () => $(`.in-fotos button[data-c="${c}"][data-n="${n}"]`);
  const mostra = () => { const i = IDEIAS[c]; F.innerHTML = `<img src="${src(i, n)}" alt="${i.nome}, ideia ${n}" width="433" height="403">`; $('#in-nome').textContent = i.nome; $('#in-conta').textContent = `${n} de ${i.fotos}`; esconde(atual()); return $('img', F); };
  const daMini = (img, r) => { const g = img.getBoundingClientRect(); return `translate(${r.left + r.width / 2 - g.left - g.width / 2}px,${r.top + r.height / 2 - g.top - g.height / 2}px) scale(${r.width / g.width})`; };
  const fundo = (ida, ms) => { const o = { duration: ms, easing: 'ease-out', direction: ida ? 'normal' : 'reverse' }; anima(V, [{ backgroundColor: '#2b1c1100' }, { backgroundColor: '#2b1c11f2' }], o); $$('header,footer', V).forEach(e => anima(e, [{ opacity: 0 }, { opacity: 1 }], o)); };
  const anda = s => { if (saindo) return; n = (n - 1 + s + IDEIAS[c].fotos) % IDEIAS[c].fotos + 1; anima(mostra(), [{ transform: `translateX(${s * 70}px) rotate(${s * 3}deg) scale(.94)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 340, easing: MOLA }); };
  const fecha = () => { if (saindo || !V.open) return; const img = $('img', F), b = atual(), r = b.getBoundingClientRect(), naTela = r.bottom > 0 && r.top < innerHeight; if (calma.matches || !img.animate) return V.close();
    saindo = true; const de = getComputedStyle(img).transform; img.getAnimations().forEach(x => x.cancel()); fundo(false, 280);
    const fim = naTela ? { transform: daMini(img, r) } : { transform: 'scale(.85)', opacity: 0 }; anima(img, [{ transform: de }, fim], { duration: 300, easing: SUAVE }); setTimeout(() => V.open && V.close(), 300); };
  $('#in-lista').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (!b || V.open) return; c = +b.dataset.c; n = +b.dataset.n; const r = $('img', b).getBoundingClientRect(), img = mostra(); V.showModal(); document.documentElement.style.overflow = 'hidden'; window.CerenaMovimento?.lenis?.stop(); fundo(true, 300); anima(img, [{ transform: daMini(img, r) + ' rotate(-4deg)' }, { transform: 'none' }], { duration: 520, easing: MOLA }); });
  V.addEventListener('close', () => { V.getAnimations({ subtree: true }).forEach(x => x.cancel()); saindo = false; esconde(null); document.documentElement.style.overflow = ''; window.CerenaMovimento?.lenis?.start(); atual()?.focus({ preventScroll: true }); });
  V.addEventListener('cancel', e => { e.preventDefault(); fecha(); });
  $('#in-fecha').onclick = fecha; $('#in-antes').onclick = () => anda(-1); $('#in-depois').onclick = () => anda(1); F.onclick = e => { if (!e.target.closest('img')) fecha(); };
  V.addEventListener('keydown', e => { if (e.key === 'ArrowRight') anda(1); if (e.key === 'ArrowLeft') anda(-1); });
  let t = null; $('#in-foto').addEventListener('touchstart', e => t = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null, { passive: true }); $('#in-foto').addEventListener('touchend', e => { if (!t || (window.visualViewport?.scale || 1) > 1.05) return; const x = e.changedTouches[0].clientX - t[0], y = e.changedTouches[0].clientY - t[1]; t = null; if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.5) anda(x < 0 ? 1 : -1); }, { passive: true });
})();
