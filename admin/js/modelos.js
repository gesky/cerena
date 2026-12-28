/* modelos de formulário */
window.Modelos = (() => {
  const c = (tipo, p, x = {}) => ({ tipo, p, obrigatoria: false, ajuda: '', ...x }), s = { obrigatoria: true };
  const contato = () => [c('texto', 'Seu nome', s), c('telefone', 'WhatsApp', { ...s, ajuda: 'Com DDD' })];
  const M = {
    branco: { nome: 'Em branco', titulo: '', descricao: '', arte: 'autorais', campos: [c('texto', 'Seu nome', s)] },
    sugestao: { nome: 'Sugestão de oficina', titulo: 'Sugira uma oficina', descricao: 'Qual oficina você gostaria de ver na Cerena? Me conta sua ideia. As sugestões ajudam a escolher os próximos encontros.', arte: 'aulas', emLinks: true, linkTitulo: 'Sugira uma oficina', linkTexto: 'Conta o que você quer criar', mensagem: 'Obrigada pela ideia! Vou ler com carinho.', campos: [
      c('texto', 'Seu nome', s), c('paragrafo', 'Que oficina você gostaria de fazer?', { ...s, ajuda: 'Pode ser uma peça, uma técnica ou um tema.' }),
      c('unica', 'Você já trabalhou com cerâmica fria?', { opcoes: ['Nunca', 'Já experimentei', 'Faço sempre'] }), c('multipla', 'Quais dias são melhores para você?', { opcoes: ['Durante a semana, de dia', 'Durante a semana, à noite', 'Sábado', 'Domingo'] }),
      c('unica', 'Você viria com alguém?', { opcoes: ['Sozinha(o)', 'Com mais uma pessoa', 'Com um grupo'] }), c('telefone', 'WhatsApp', { ajuda: 'Só se quiser que eu avise quando a oficina sair.' })] },
    artista: { nome: 'Proposta de artista', titulo: 'Faça a sua oficina com a Cerena', descricao: 'Você é artista ou artesã(o) e quer ensinar o que faz? Conte sobre o seu trabalho e a oficina que imagina. Eu leio cada proposta e respondo pelo WhatsApp.', arte: 'oficinas', emLinks: true, linkTitulo: 'Faça a sua oficina com a Cerena', linkTexto: 'Para artistas que querem ensinar', mensagem: 'Recebi sua proposta! Vou ler com calma e te respondo pelo WhatsApp.', campos: [
      c('secao', 'Sobre você'), ...contato(), c('texto', 'Cidade', s), c('link', 'Instagram ou portfólio', { ...s, ajuda: 'Pode ser o @ ou um link.' }),
      c('secao', 'Sobre a oficina'), c('texto', 'Qual técnica ou arte você ensina?', s), c('paragrafo', 'Como seria a oficina?', { ...s, ajuda: 'O que as pessoas vão criar e levar para casa.' }), c('unica', 'Você já deu oficinas antes?', { ...s, opcoes: ['Sim', 'Ainda não'] }),
      c('lista', 'Quanto tempo dura?', { opcoes: ['Até 2 horas', 'De 2 a 3 horas', 'De 3 a 4 horas', 'Mais de um encontro'] }), c('numero', 'Quantas pessoas cabem?'), c('paragrafo', 'Que materiais e estrutura são necessários?'), c('texto', 'Que dias você tem disponíveis?')] },
    ficha: { nome: 'Ficha de participante', titulo: 'Antes da nossa oficina', descricao: 'Algumas perguntas rápidas para eu preparar tudo para você.', arte: 'clube', mensagem: 'Tudo certo! Nos vemos na oficina.', campos: [
      ...contato(), c('unica', 'Você já trabalhou com cerâmica fria?', { opcoes: ['Nunca', 'Já experimentei', 'Faço sempre'] }), c('texto', 'Tem alguma alergia ou restrição alimentar?', { ajuda: 'Se não tiver, deixe em branco.' }), c('texto', 'Precisa de alguma adaptação para participar?'), c('unica', 'Posso publicar fotos em que você aparece?', { ...s, opcoes: ['Pode', 'Prefiro que não'] })] },
    avaliacao: { nome: 'Depois do encontro', titulo: 'Como foi para você?', descricao: 'Sua opinião me ajuda a cuidar melhor dos próximos encontros.', arte: 'clube', mensagem: 'Obrigada por contar! Espero te ver de novo.', campos: [
      c('escala', 'O que achou do encontro?', { ...s, de: 'Não gostei', ate: 'Amei' }), c('paragrafo', 'Do que você mais gostou?'), c('paragrafo', 'O que poderia ser melhor?'), c('unica', 'Posso publicar seu comentário?', { opcoes: ['Pode, com meu nome', 'Pode, sem meu nome', 'Prefiro que não'] }), c('texto', 'Seu nome')] }
  };
  const cria = k => { const { nome, ...m } = JSON.parse(JSON.stringify(M[k])); return { emLinks: false, linkTitulo: '', linkTexto: '', mensagem: '', ...m, campos: m.campos.map((x, i) => ({ id: 'p' + (i + 1), ...x })) }; };
  return { lista: () => Object.entries(M).map(([k, m]) => [k, m.nome, m.campos.filter(x => x.tipo !== 'secao').length]), cria, iniciais: () => [{ id: 'sugerir-oficina', ...cria('sugestao') }, { id: 'ministrar-oficina', ...cria('artista') }] };
})();
