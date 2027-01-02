# Site Cerena Arte

Abra `index.html` no navegador. Para publicar, suba a pasta inteira no GitHub Pages.

- **Painel da Amanda:** `admin/index.html` (publicado: `seusite/admin/`). Encontros, fotos do mosaico, carrossel, formulários e quadro de afazeres são mudados por lá. Para ligar o Firebase, siga o `GUIA-FIREBASE.md`
- **Página de links (no lugar do Linktree):** `links/index.html` (publicado: `seusite/links/`). Cartões, cores e frase são editados na aba Links do painel
- **Inscritos:** botão em cada encontro do painel. A reserva do site grava em `inscricoes` como pendente; a Amanda confirma, e a vaga e a entrada em Custos são lançadas juntas
- **Inspirações:** página `/inspiracoes/`, aberta pelo QR code das mesas. As categorias estão no começo de `assets/js/inspiracoes.js` e as fotos em `assets/img/inspiracoes`
- **Agenda:** primeira aba do painel. Guarda os compromissos na coleção `agenda`, só da Amanda, e mostra junto os encontros, os prazos do Quadro e os feriados nacionais
- **Google:** `sitemap.xml`, `robots.txt`, dados do ateliê no `index.html` e de cada encontro no `assets/js/encontro.js`. Página de dúvidas em `ceramica-fria-botucatu.html`. Reserva, formulários, links, termos e privacidade ficam fora da busca de propósito
- **Caixa:** aba do painel com o saldo da Cerena. Recebe sozinho o lucro (ou prejuízo) de cada oficina finalizada. Coleções `caixa` e `caixa_ajustes`, só da Amanda
- **Custos:** aba do painel com entradas, custos e lucro de cada oficina. Fica na coleção `contas` do Firestore, que só a Amanda lê
- **Calendário:** `encontros.html`, montado sozinho com os encontros publicados
- **Formulários:** criados no painel, abrem em `formulario.html?f=nome-do-formulario`
- **Pix, WhatsApp e dados da empresa:** `assets/js/dados.js`. Os encontros e fotos desse arquivo só valem até o primeiro login no painel, que copia tudo para o Firebase. Depois disso, mude pelo painel
- **Foto da Amanda:** `assets/img/amanda.webp`
- **Texto Sobre:** `index.html` (procure por TEXTO PROVISÓRIO)
- **Carrossel inicial do porta polaroid:** três fotos quadradas (640 x 640), `assets/img/polaroid-1.webp` a `polaroid-3.webp`, na lista `carrossel` do `dados.js`. O `assets/js/polaroid.js` guarda cópias usadas só ao abrir o site direto do computador: publicado, ele não é carregado
- **Fotos do encontro:** `assets/img/encontro-pintura.webp` e `encontro-maos.webp`
- **Depois de ter o domínio:** use o endereço completo da imagem em `og:image` (essa imagem fica em JPG de propósito, porque nem todo aplicativo mostra prévia em WebP), no topo de cada página
- **Peças 3D:** código em `fonte-3d/`. Para gerar de novo, na pasta do site: `npm i three esbuild && npx esbuild fonte-3d/cena.js --bundle --minify --format=iife --outfile=assets/js/cena.js`
- **Animações e rolagem suave:** `assets/css/movimento.css` e `assets/js/movimento.js` (código em `fonte-3d/movimento.js`, usa a biblioteca Lenis: `npm i lenis esbuild`). Para desligar tudo, remova essas duas linhas das páginas
