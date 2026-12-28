/* BANCO: uma porta só para os dados. Com o Firebase configurado, grava na nuvem.
   Sem configuração, funciona em modo de teste, guardando apenas neste navegador. */
(() => {
  const F = window.CERENA_FIREBASE || {}, nuvem = !!(F.apiKey && F.projectId);
  const PUBLICAS = ['encontros', 'mural', 'carrossel', 'formularios'];
  const novoId = () => [...crypto.getRandomValues(new Uint8Array(15))].map(n => 'abcdefghijklmnopqrstuvwxyz0123456789'[n % 36]).join('');
  /* toda mudança pública avisa o site de que há versão nova */
  const comAviso = ops => { const v = {}; ops.forEach(o => { if (PUBLICAS.includes(o.col)) v['v_' + o.col] = Date.now(); }); return Object.keys(v).length ? [...ops, { col: 'site', id: 'estado', dados: v }] : ops; };
  const ERROS = {
    'auth/invalid-credential': 'E-mail ou senha incorretos.', 'auth/wrong-password': 'E-mail ou senha incorretos.', 'auth/user-not-found': 'E-mail ou senha incorretos.', 'auth/invalid-login-credentials': 'E-mail ou senha incorretos.',
    'auth/invalid-email': 'Confira o e-mail digitado.', 'auth/too-many-requests': 'Muitas tentativas seguidas. Espere alguns minutos.', 'auth/network-request-failed': 'Sem conexão com a internet.',
    'permission-denied': 'Esta conta não tem permissão. Confira o UID nas regras do Firestore.', 'unavailable': 'Sem conexão com a internet. Tente de novo.', 'resource-exhausted': 'O limite gratuito do dia foi atingido. Tente de novo amanhã.'
  };
  const traduz = e => new Error(ERROS[e.code] || e.message || 'Algo deu errado. Tente de novo.');

  const Teste = () => {
    const ler = c => { try { return JSON.parse(localStorage.getItem('cerena-teste:' + c)) || {}; } catch { return {}; } };
    const ouvintes = {}, avisa = c => (ouvintes[c] || []).forEach(f => f(Object.entries(ler(c)).map(([id, d]) => ({ id, ...d }))));
    let aoMudar = () => {}; const dentro = () => sessionStorage.getItem('cerena-teste-entrou') === '1';
    addEventListener('storage', e => { if (e.key?.startsWith('cerena-teste:')) avisa(e.key.slice(13)); });
    return {
      aoMudarUsuario(f) { aoMudar = f; f(dentro() ? { email: 'modo de teste' } : null); },
      async entrar() { sessionStorage.setItem('cerena-teste-entrou', '1'); aoMudar({ email: 'modo de teste' }); },
      async sair() { sessionStorage.removeItem('cerena-teste-entrou'); aoMudar(null); },
      async trocarSenha() { throw new Error('No modo de teste não há senha.'); },
      ouvir(c, f) { (ouvintes[c] ||= []).push(f); queueMicrotask(() => avisa(c)); return () => ouvintes[c] = ouvintes[c].filter(x => x !== f); },
      async pegar(c, id) { return ler(c)[id] || null; },
      async lote(ops) {
        const t = {}, antes = {};
        ops.forEach(o => { const col = t[o.col] ||= ler(o.col); if (o.apagar) delete col[o.id]; else col[o.id] = { ...(col[o.id] || {}), ...JSON.parse(JSON.stringify(o.dados)) }; });
        try { for (const c in t) { antes[c] = localStorage.getItem('cerena-teste:' + c); localStorage.setItem('cerena-teste:' + c, JSON.stringify(t[c])); } }
        catch { for (const c in antes) antes[c] === null ? localStorage.removeItem('cerena-teste:' + c) : localStorage.setItem('cerena-teste:' + c, antes[c]); throw new Error('O modo de teste encheu a memória do navegador. Apague algumas fotos ou ligue o Firebase.'); }
        Object.keys(t).forEach(avisa);
      },
      limpar() { Object.keys(localStorage).filter(k => k.startsWith('cerena-teste:')).forEach(k => localStorage.removeItem(k)); }
    };
  };

  const Nuvem = () => {
    firebase.initializeApp(F); const auth = firebase.auth(), db = firebase.firestore();
    return {
      aoMudarUsuario(f) { auth.onAuthStateChanged(f); },
      async entrar(email, senha) { try { await auth.signInWithEmailAndPassword(email, senha); } catch (e) { throw traduz(e); } },
      sair: () => auth.signOut(),
      async trocarSenha(email) { try { await auth.sendPasswordResetEmail(email); } catch (e) { throw traduz(e); } },
      ouvir(c, f, erro) { return db.collection(c).onSnapshot(s => f(s.docs.map(d => ({ id: d.id, ...d.data() }))), e => erro?.(traduz(e))); },
      async pegar(c, id) { try { const d = await db.collection(c).doc(id).get(); return d.exists ? d.data() : null; } catch (e) { throw traduz(e); } },
      async lote(ops) {
        try { for (let i = 0; i < ops.length; i += 400) { const b = db.batch(); ops.slice(i, i + 400).forEach(o => { const r = db.collection(o.col).doc(o.id); o.apagar ? b.delete(r) : b.set(r, o.dados, { merge: true }); }); await b.commit(); } } catch (e) { throw traduz(e); }
      }
    };
  };

  const B = nuvem ? Nuvem() : Teste();
  window.Banco = {
    nuvem, novoId, ...B,
    lote: ops => B.lote(comAviso(ops)),
    async salvar(col, id, dados) { id ||= novoId(); await this.lote([{ col, id, dados }]); return id; },
    apagar(col, id) { return this.lote([{ col, id, apagar: true }]); },
    /* primeira vez: copia para o painel o que já está no site, para nada sumir */
    async preparar() {
      await B.pegar('quadro_ajustes', 'etiquetas'); /* só a Amanda consegue ler: confirma a permissão */
      const e = await B.pegar('site', 'estado'); const forms = () => Modelos.iniciais().map(({ id, ...d }, i) => ({ col: 'formularios', id, dados: { ...d, status: 'publicado', ordem: (i + 1) * 1000, criado: Date.now() } }));
      if (e && e.ativo) { if (!e.formularios) await this.lote([...forms(), { col: 'site', id: 'estado', dados: { formularios: true } }]); return false; }
      const C = window.CERENA, ops = forms();
      C.encontros.forEach(({ id, ...d }) => ops.push({ col: 'encontros', id, dados: { ...d, vagas: d.vagas ?? null, status: 'publicado', criado: Date.now() } }));
      C.mural.filter(m => m.foto).forEach((m, i) => ops.push({ col: 'mural', id: novoId(), dados: { foto: m.foto, legenda: m.legenda || '', tamanho: m.tamanho || '', ordem: (i + 1) * 1000 } }));
      C.carrossel.forEach((foto, i) => ops.push({ col: 'carrossel', id: 'foto' + (i + 1), dados: { foto, ordem: i + 1 } }));
      ['Para fazer', 'Fazendo', 'Secando', 'Pronto'].forEach((nome, i) => ops.push({ col: 'quadro_listas', id: novoId(), dados: { nome, ordem: (i + 1) * 1000 } }));
      ops.push({ col: 'quadro_ajustes', id: 'etiquetas', dados: { itens: [['Oficina', '#63adb0'], ['Peça autoral', '#d37f9b'], ['Encomenda', '#eacb80'], ['Compras', '#b9d17f'], ['Divulgação', '#c3a6d8'], ['Urgente', '#d9694f']].map(([nome, cor], i) => ({ id: 'e' + (i + 1), nome, cor })) } });
      ops.push({ col: 'site', id: 'estado', dados: { ativo: true, formularios: true } });
      await this.lote(ops); return true;
    }
  };
})();
