/* página de links: o conteúdo vem da aba Links do painel */
(async () => {
  const { $, quando, futuros } = CerenaUtil, P = CerenaPlaca, lista = $('#links'), CH = 'cerena-links'; let ultimo = '';
  const pinta = (d, forms, data) => {
    const its = d.itens.filter(i => !i.oculto && P.href(i) && (i.destino !== 'form' || !forms || forms.includes(i.alvo))), txt = JSON.stringify([d.fundo, d.frase, its, data]); if (txt === ultimo) return; const primeira = !ultimo; ultimo = txt;
    document.body.style.setProperty('--f', P.cor(d.fundo)); document.body.classList.toggle('escuro', d.fundo === 'marrom'); $('meta[name=theme-color]').content = P.cor(d.fundo); $('#frase').textContent = d.frase || '';
    lista.innerHTML = its.map((i, n) => `<li style="--i:${n}${primeira ? '' : ';animation:none'}"><a class="${P.classe(i, d.fundo)}" style="${P.estilo(i)}" href="${CerenaUtil.esc(P.href(i))}"${['url', 'whatsapp', 'instagram'].includes(i.destino) ? ' rel="noopener"' : ''}>${P.miolo(i, i.texto || (i.destino === 'encontros' ? data : ''))}</a></li>`).join('');
  };
  /* mostra na hora a última versão vista neste aparelho e confere se mudou */
  let g = null; try { g = JSON.parse(localStorage.getItem(CH)); } catch {} if (g?.d?.itens) pinta(g.d, g.forms, g.data);
  const [l, f, e] = await Promise.allSettled([CerenaConteudo.links(), CerenaConteudo.formularios(), CerenaConteudo.encontros()]);
  if (l.status === 'rejected' && g) return;
  const d = l.value || CERENA.links, forms = f.status === 'fulfilled' ? f.value.map(x => x.id) : null, p = e.status === 'fulfilled' ? futuros()[0] : null, data = p ? `Próximo: ${quando(p)}` : 'Novas datas em breve';
  pinta(d, forms, data); try { localStorage.setItem(CH, JSON.stringify({ d, forms, data })); } catch {}
})();
