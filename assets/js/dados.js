/* ============================================================
   CERENA ARTE: TUDO O QUE MUDA NO DIA A DIA FICA AQUI
   Edite só este arquivo para trocar encontros, vagas, Pix, WhatsApp e fotos do mural.
   ============================================================ */
window.CERENA = {
  whatsapp: '5514996552185',              // só números, com 55 + DDD
  instagram: 'cerena.arte',
  pix: {
    chave: '+5514996552185',              // celular: +55DDDNUMERO | e-mail | CPF/CNPJ só com números
    chaveVisivel: '(14) 99655-2185',
    nome: 'CERENA ARTE',                  // até 25 letras, sem acento
    cidade: 'BOTUCATU'
  },
  // Dados exigidos por lei em site que vende (Decreto 7.962/2013).
  // Enquanto vazios, aparecem destacados em rosa nas páginas de política.
  empresa: { razao: '', documento: 'CPF 431.630.858-06', endereco: '', email: '', atualizado: '30 de dezembro de 2026' },

  // ENCONTROS: o primeiro com data futura vira o destaque da home.
  // Sai do ar sozinho quando começa. Sem nenhum, aparece o aviso "próximo em breve".
  encontros: [
    {
      id: 'ceramica-fria-e-brunch',
      titulo: 'Cerâmica fria & Brunch',
      chamada: 'Serão dois encontros para você colocar a mão na massa e criar uma peça de cerâmica fria do zero. Não é necessário ter experiência.',
      datas: ['2027-01-23', '2027-01-30'],  // uma ou mais datas
      inicio: '14:00', fim: '17:00',
      local: 'Full Coffee', endereco: 'R. Cel. José V. Vilas Bôas, 307, Centro, Botucatu, SP',
      opcoes: [
        { nome: 'Individual', pessoas: 1, preco: 180 },
        { nome: 'Dupla', pessoas: 2, preco: 340 }
      ],
      vagas: null,                          // null = "Vagas limitadas". Número = mostra quantas restam. 0 = esgotado
      foto: 'assets/img/encontro-pintura.webp',
      foto2: 'assets/img/encontro-maos.webp',
      descricao: ['Serão dois encontros para você colocar a mão na massa e criar uma peça de cerâmica fria do zero. Não é necessário ter experiência.'],
      inclui: ['500g de cerâmica fria', 'Todos os materiais necessários', 'Brunch delicioso', 'Orientação durante toda a experiência'],
      importante: 'A oficina é composta por dois encontros complementares. É preciso ter disponibilidade para participar das duas datas.'
    }
  ],
  // CARROSSEL dentro do porta polaroid: fotos quadradas (640 x 640)
  carrossel: ['assets/img/polaroid-1.webp', 'assets/img/polaroid-2.webp', 'assets/img/polaroid-3.webp'],

  // MURAL DE FOTOS: sem "foto", aparece um espaço reservado.
  // tamanho: 'g' = grande, 'v' = vertical, 'h' = horizontal, vazio = normal
  mural: [
    { foto: 'assets/img/mural-moldura.webp', tamanho: 'g', legenda: 'Porta polaroid ganhando cor' },
    { foto: '', tamanho: '', legenda: 'Foto de evento' },
    { foto: 'assets/img/mural-imas.webp', tamanho: 'v', legenda: 'Ímãs de geladeira' },
    { foto: '', tamanho: '', legenda: 'Foto de oficina' },
    { foto: '', tamanho: 'h', legenda: 'Foto de evento' },
    { foto: 'assets/img/mural-pintura.webp', tamanho: '', legenda: 'Pintura de marca-páginas' },
    { foto: '', tamanho: '', legenda: 'Foto de evento' },
    { foto: '', tamanho: 'h', legenda: 'Foto de oficina' },
    { foto: '', tamanho: '', legenda: 'Foto de evento' },
    { foto: 'assets/img/mural-gode.webp', tamanho: '', legenda: 'Ímã em formato de godê' }
  ],

  // PÁGINA DE LINKS: ponto de partida. Depois do primeiro login, mude pela aba Links do painel.
  links: {
    fundo: 'azul', frase: 'Ateliê de cerâmica fria em Botucatu. Feito à mão, com serenidade.',
    itens: [
      { id: 'site', titulo: 'Nosso site', texto: 'Clube, oficinas e encomendas', destino: 'site', alvo: '', icone: 'desenho', valor: 'autorais', cor: 'claro', oculto: false },
      { id: 'encontros', titulo: 'Encontros', texto: '', destino: 'encontros', alvo: '', icone: 'desenho', valor: 'clube', cor: 'palha', oculto: false },
      { id: 'sugerir', titulo: 'Sugira uma oficina', texto: 'Conta o que você quer criar', destino: 'form', alvo: 'sugerir-oficina', icone: 'desenho', valor: 'aulas', cor: 'rosaclaro', oculto: false },
      { id: 'ministrar', titulo: 'Faça a sua oficina com a Cerena', texto: 'Para artistas que querem ensinar', destino: 'form', alvo: 'ministrar-oficina', icone: 'desenho', valor: 'oficinas', cor: 'musgo', oculto: false }
    ]
  }
};
