/* página de links */
(() => {
  const { $, esc, quando, futuros } = CerenaUtil, lista = $('#links'), PLACA = $('#placa').innerHTML;
  const cores = ['var(--claro)', 'var(--palha)', 'var(--rosa-claro)', '#cfe3a0'];
  const poe = (f, i) => { const li = document.createElement('li'); li.style.setProperty('--c', cores[i % 4]); li.innerHTML = `<a href="../formulario.html?f=${encodeURIComponent(f.id)}">${PLACA}<img src="../assets/img/peca-${/^(autorais|encomendas|oficinas|clube|aulas)$/.test(f.arte) ? f.arte : 'autorais'}.webp" alt="" width="560" height="560"><span><strong>${esc(f.linkTitulo || f.titulo)}</strong>${f.linkTexto ? `<small>${esc(f.linkTexto)}</small>` : ''}</span></a>`; lista.append(li); };
  CerenaConteudo.encontros().then(() => { const e = futuros()[0]; $('#link-data').textContent = e ? `Próximo: ${quando(e)}` : 'Novas datas em breve'; }).catch(() => {});
  CerenaConteudo.formularios().then(l => l.filter(f => f.emLinks).forEach((f, i) => poe(f, i + 2))).catch(() => {});
})();
