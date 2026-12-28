(() => {
  const { $, $$, esc, dias, meses, semana, quando, horario, valores, wa, futuros, esgotado, vagasTexto } = CerenaUtil;
  /* ---------- encontros ---------- */
  const alvo = $('#lista-encontros');
  const etiqueta = e => { const v = vagasTexto(e); return `
    <article class="etiqueta">
      <svg class="cordao" viewBox="0 0 154 150" aria-hidden="true"><path pathLength="1" d="M-10 18C60 4 96 30 92 62S40 96 58 116s70-6 96-34"/></svg>
      <div class="etiqueta-corpo">
        <div class="quando${e.datas.length > 1 ? ' varias' : ''}"><strong>${dias(e)}</strong><span>${meses(e)}<br>${semana(e)}<br>${horario(e)}</span></div>
        <h3>${esc(e.titulo)}</h3>
        <p class="chamada">${esc(e.chamada)}</p>
        <dl><div><dt>Onde</dt><dd>${esc(e.local)}, Botucatu-SP</dd></div><div><dt>Valor</dt><dd>${valores(e).join('<br>')}</dd></div>${e.inclui?.length ? `<div class="incluso"><dt>O que está incluso</dt><dd><ul>${e.inclui.map(x => `<li>${esc(x)}</li>`).join('')}</ul></dd></div>` : ''}</dl>
        <p class="selo-vagas">${v}</p>
        ${esgotado(e) ? `<a class="botao" target="_blank" rel="noopener" href="${wa(`Oi, Amanda! Vi que "${e.titulo}" esgotou. Posso entrar na lista de espera?`)}">Entrar na lista de espera</a>` : `<a class="botao" href="encontro.html?e=${e.id}">Reservar minha vaga</a>`}
      </div>
      <a class="etiqueta-foto" href="encontro.html?e=${e.id}" tabindex="-1" aria-hidden="true"><img src="${esc(e.foto)}" alt="" width="880" height="1080"></a>
    </article>`; };
  const pintaEncontros = () => { const fs = futuros();
  if (!fs.length) alvo.innerHTML = `<div class="etiqueta vazia"><div class="etiqueta-corpo"><h3>O próximo encontro está sendo preparado</h3><p class="chamada">Me chama no WhatsApp que eu aviso quando a data sair.</p><a class="botao" target="_blank" rel="noopener" href="${wa('Oi, Amanda! Quero saber quando sair o próximo encontro criativo.')}">Quero ser avisada</a></div></div>`;
  else alvo.innerHTML = etiqueta(fs[0]) + (fs.length > 1 ? `<ul class="mais-encontros">${fs.slice(1).map(e => `<li><a href="encontro.html?e=${e.id}"><b>${quando(e)}</b><span>${esc(e.titulo)}</span><i>${typeof e.vagas === 'number' ? vagasTexto(e) : valores(e)[0]}</i></a></li>`).join('')}</ul>` : '');
    window.CerenaMovimento?.novos(alvo); };
  const semConexao = () => { alvo.innerHTML = `<div class="etiqueta vazia"><div class="etiqueta-corpo"><h3>Não deu para carregar os encontros</h3><p class="chamada">Atualize a página ou me chama no WhatsApp que eu conto as próximas datas.</p><a class="botao" target="_blank" rel="noopener" href="${wa('Oi, Amanda! Quais são os próximos encontros?')}">Chamar no WhatsApp</a></div></div>`; };
  CerenaConteudo.encontros().then(pintaEncontros, semConexao);

  /* ---------- 3D: sem WebGL, ficam as imagens ---------- */
  const toque = matchMedia('(pointer: coarse)').matches, dica = $('#dica'), tela = $('#moldura'), balao = $('#balao');
  const cores = $$('.tintas button[data-cor]'), marca = b => cores.forEach(o => o.setAttribute('aria-pressed', o === b));
  let topo = null, vit = null, pintou = false;
  if (toque) { dica.textContent = 'Toque em uma cor para pintar o porta polaroid.'; marca(null); }
  cores.forEach(b => b.onclick = () => { topo?.cor(b.dataset.cor); marca(b); if (toque && !pintou) dica.textContent = 'Agora é só passar o dedo na moldura.'; });
  $('#recomecar').onclick = () => topo?.limpa();
  tela.addEventListener('pintou', () => { pintou = true; });
  tela.addEventListener('inspirou', () => { balao.hidden = false; setTimeout(() => balao.classList.add('falou'), 1300); });
  $('button', balao).onclick = () => { balao.classList.add('saindo'); setTimeout(() => balao.hidden = true, 260); };

  /* ---------- o que eu faço: um assunto por vez, conforme a rolagem ---------- */
  const secao = $('#ofertas'), linhas = $$('.oferta'), pontos = $('.pontos'), palcoFixo = $('.fixo'); let agora = -1;
  const ativa = i => { if (i === agora) return; const ida = i > agora; agora = i; linhas.forEach((l, k) => { l.classList.toggle('ativa', k === i); l.classList.toggle('passou', k < i); }); $$('button', pontos).forEach((b, k) => b.setAttribute('aria-pressed', k === i)); $('.vitrine-palco').dataset.cor = linhas[i].dataset.peca; vit?.mostra(linhas[i].dataset.peca, ida); };
  const passo = () => { const r = secao.getBoundingClientRect(), curso = r.height - palcoFixo.offsetHeight; ativa(Math.max(0, Math.min(linhas.length - 1, Math.floor(-r.top / curso * linhas.length)))); };
  const ligaPalco = () => {
    document.body.classList.add('com-3d'); pontos.innerHTML = linhas.map(l => `<button type="button" aria-label="${esc($('h3', l).textContent)}"></button>`).join('');
    $$('button', pontos).forEach((b, i) => b.onclick = () => { const r = secao.getBoundingClientRect(), y = scrollY + r.top + (r.height - palcoFixo.offsetHeight) * (i + .5) / linhas.length, L = window.CerenaMovimento?.lenis; L ? L.scrollTo(y, { duration: 1 }) : scrollTo(0, y); });
    /* no celular, a barra do navegador some e volta durante a rolagem: a altura fica travada para nada mudar de tamanho */
    let larg = 0; const trava = () => { if (innerWidth === larg) return; larg = innerWidth; secao.style.removeProperty('--tela'); if (toque) secao.style.setProperty('--tela', palcoFixo.offsetHeight + 'px'); }; trava(); addEventListener('resize', trava);
    try { vit = CerenaCena.vitrine($('#vitrine')); window.__vit = vit; $('#vitrine').addEventListener('girou', () => $('.gire').classList.add('foi'), { once: true }); if (document.readyState === 'complete') vit.prepara(linhas.map(l => l.dataset.peca)); else addEventListener('load', () => vit.prepara(linhas.map(l => l.dataset.peca))); } catch (e) { document.body.classList.remove('com-3d'); return; }
    let t = false; const roda = () => { if (!t) { t = true; requestAnimationFrame(() => { t = false; passo(); }); } }; addEventListener('scroll', roda, { passive: true }); addEventListener('resize', roda); passo();
  };
  const inicia = padrao => { try { topo = CerenaCena.topo(tela, []); CerenaConteudo.carrossel().catch(() => null).then(f => topo.fotos(f && !(location.protocol === 'file:' && f.some(u => !u.startsWith('data:'))) ? f : padrao)); window.__topo = topo; ligaPalco(); } catch (e) { $('.hero-palco').classList.add('sem-3d'); } };
  /* aberto direto do computador, o navegador não deixa o 3D ler arquivos: usa as cópias embutidas */
  if (location.protocol === 'file:') { const s = document.createElement('script'); s.src = 'assets/js/polaroid.js'; s.onload = () => inicia(window.CERENA_POLAROID); s.onerror = () => inicia([]); document.head.append(s); } else inicia(CERENA.carrossel);
  /* no celular, ao rolar para longe o toque volta a rolar a página normalmente */
  new IntersectionObserver(e => { if (!e[0].isIntersecting && toque) { topo?.desarma(); marca(null); } }).observe($('.hero-palco'));

  /* ---------- mural ---------- */
  let fotos = []; const grade = $('#mural-grade'), visor = $('#visor'); let atual = 0;
  const dentro = f => f.foto ? `<img src="${esc(f.foto)}" alt="${esc(f.legenda)}" loading="lazy">` : `<span class="vago"><svg viewBox="0 0 64 56" aria-hidden="true"><path d="M8 16h12l5-8h14l5 8h12v32H8z"/><circle cx="32" cy="31" r="10"/></svg></span>`;
  const pintaMural = l => { fotos = l; if (!l.length) { $('#mural').hidden = true; return; } grade.innerHTML = fotos.map((f, i) => `<li class="t-${f.tamanho || 'n'} c${i % 5}" data-i="${i}"><button type="button" aria-label="Ampliar: ${esc(f.legenda)}">${dentro(f)}<em>${esc(f.legenda)}</em></button></li>`).join(''); window.CerenaMovimento?.novos(grade); };
  /* as fotos só são baixadas quando a pessoa chega perto da seção */
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); CerenaConteudo.mural().then(pintaMural, () => pintaMural([])); } }, { rootMargin: '1400px' }).observe($('#mural'));
  const mostra = i => { atual = (i + fotos.length) % fotos.length; const f = fotos[atual]; $('#visor-foto').innerHTML = dentro(f); $('#visor-legenda').textContent = f.legenda; $('#visor-foto').className = `c${atual % 5}`; };
  grade.onclick = e => { const l = e.target.closest('li'); if (l) { mostra(+l.dataset.i); visor.showModal(); } };
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const anda = p => { mostra(atual + p); if (!quieto) $('#visor-foto').firstElementChild.animate([{ opacity: 0, transform: `translateX(${p * 36}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' }); };
  const fecha = () => { if (quieto) return visor.close(); visor.animate([{ opacity: 1 }, { opacity: 0, translate: '0 20px', scale: .97 }], { duration: 200, easing: 'ease-in' }).onfinish = () => visor.close(); };
  $('#anterior').onclick = () => anda(-1); $('#proxima').onclick = () => anda(1); $('#fechar').onclick = fecha;
  visor.addEventListener('cancel', e => { e.preventDefault(); fecha(); });
  visor.onclick = e => { if (e.target === visor) fecha(); };
  visor.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') anda(-1); if (e.key === 'ArrowRight') anda(1); });
  let x0 = null; visor.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true }); visor.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) anda(d < 0 ? 1 : -1); });
})();
