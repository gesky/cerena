/* CERENA: busca o que a Amanda publica no painel.
   Usa a API REST do Firestore para não pesar o site com a biblioteca do Firebase. */
(() => {
  const F = window.CERENA_FIREBASE || {}, ligado = !!(F.apiKey && F.projectId);
  const RAIZ = window.CERENA_API || `https://firestore.googleapis.com/v1/projects/${F.projectId}/databases/(default)/documents`;
  const valor = v => 'stringValue' in v ? v.stringValue : 'integerValue' in v ? +v.integerValue : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'timestampValue' in v ? v.timestampValue : 'arrayValue' in v ? (v.arrayValue.values || []).map(valor) : 'mapValue' in v ? campos(v.mapValue.fields) : null;
  const campos = f => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, valor(v)]));
  const pede = async (caminho, corpo) => {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
    try { const r = await fetch(`${RAIZ}${caminho}${caminho.includes('?') ? '&' : '?'}key=${F.apiKey}`, { signal: c.signal, ...(corpo ? { method: 'POST', body: JSON.stringify(corpo) } : {}) }); if (r.status === 404) return null; if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); } finally { clearTimeout(t); }
  };
  const local = c => { try { return JSON.parse(localStorage.getItem('cerena-teste:' + c)); } catch { return null; } };

  let promessa = null;
  /* documento pequeno que diz se o painel está em uso e quando cada parte mudou */
  const estado = () => promessa ||= (async () => {
    if (!ligado) { const l = local('site'); return l && l.estado ? { ...l.estado, teste: true } : null; }
    const d = await pede('/site/estado'); return d ? campos(d.fields) : null;
  })();

  /* guarda a última versão no aparelho: quem volta ao site não baixa as fotos de novo */
  const guardado = async (nome, versao, busca) => {
    if (!('caches' in window)) return busca();
    let gaveta; const chave = new URL(`_conteudo/${nome}?v=${versao || 0}`, location.href).href;
    try { gaveta = await caches.open('cerena-conteudo'); const g = await gaveta.match(chave); if (g) return await g.json(); } catch { return busca(); }
    const dados = await busca();
    try { for (const k of await gaveta.keys()) if (k.url.includes(`_conteudo/${nome}?`)) await gaveta.delete(k); await gaveta.put(chave, new Response(JSON.stringify(dados), { headers: { 'Content-Type': 'application/json' } })); } catch {}
    return dados;
  };
  const colecao = async (nome, filtro) => {
    const e = await estado(); if (!e || !e.ativo) return null;
    if (e.teste) return Object.entries(local(nome) || {}).map(([id, d]) => ({ id, ...d })).filter(d => !filtro || d[filtro[0]] === filtro[1]);
    return guardado(nome, e['v_' + nome], async () => {
      const q = { structuredQuery: { from: [{ collectionId: nome }] } };
      if (filtro) q.structuredQuery.where = { fieldFilter: { field: { fieldPath: filtro[0] }, op: 'EQUAL', value: { stringValue: filtro[1] } } };
      return (await pede(':runQuery', q)).filter(x => x.document).map(x => ({ id: x.document.name.split('/').pop(), ...campos(x.document.fields) }));
    });
  };
  const porOrdem = l => l.sort((a, b) => (a.ordem || 0) - (b.ordem || 0));

  window.CerenaConteudo = {
    async encontros() { const l = await colecao('encontros', ['status', 'publicado']); if (l) CERENA.encontros = l.map(e => ({ ...e, vagas: typeof e.vagas === 'number' ? e.vagas : null, descricao: e.descricao || [], inclui: e.inclui || [] })).filter(e => e.datas?.length && e.opcoes?.length); return CERENA.encontros; },
    async mural() { const l = await colecao('mural'); return l ? porOrdem(l) : CERENA.mural; },
    async links() { if (!ligado) return local('site')?.links || null; const d = await pede('/site/links'); return d ? campos(d.fields) : null; },
    async formularios() { return porOrdem(await colecao('formularios', ['status', 'publicado']) || []); },
    async formulario(id) {
      if (!ligado) return (local('formularios') || {})[id] || null;
      try { const d = await pede('/formularios/' + encodeURIComponent(id)); return d ? { id, ...campos(d.fields) } : null; } catch (e) { if (e.message === 'HTTP 403') return null; throw e; }
    },
    /* o id é sorteado antes do envio: tentar de novo não grava duas vezes */
    async enviar(id, form, dados) {
      const t = JSON.stringify(dados);
      if (!ligado) { const l = local('respostas') || {}; l[id] = { form, dados: t, lida: false, enviado: Date.now() }; localStorage.setItem('cerena-teste:respostas', JSON.stringify(l)); return; }
      try { await pede(':commit', { writes: [{ update: { name: `projects/${F.projectId}/databases/(default)/documents/respostas/${id}`, fields: { form: { stringValue: form }, dados: { stringValue: t }, lida: { booleanValue: false } } }, updateTransforms: [{ fieldPath: 'enviado', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } }] }); }
      catch (e) { if (e.message !== 'HTTP 409') throw e; }
    },
    /* reserva: entra como pendente e só a Amanda lê. O código da reserva é o id, então repetir não duplica */
    async inscrever(id, d) {
      if (!ligado) { const l = local('inscricoes') || {}; l[id] ||= { ...d, criado: Date.now() }; localStorage.setItem('cerena-teste:inscricoes', JSON.stringify(l)); return; }
      const t = v => typeof v === 'number' ? { integerValue: String(v) } : typeof v === 'boolean' ? { booleanValue: v } : { stringValue: v };
      try { await pede(':commit', { writes: [{ update: { name: `projects/${F.projectId}/databases/(default)/documents/inscricoes/${id}`, fields: Object.fromEntries(Object.entries(d).map(([k, v]) => [k, t(v)])) }, updateTransforms: [{ fieldPath: 'criado', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } }] }); }
      catch (e) { if (e.message !== 'HTTP 409') throw e; }
    },
    async carrossel() { const l = await colecao('carrossel'); return l && l.length ? porOrdem(l).map(x => x.foto).filter(Boolean) : null; }
  };
})();
