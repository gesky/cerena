# Ligar o painel ao Firebase

Leva uns 15 minutos e é feito uma vez só. O plano gratuito (Spark) basta e não pede cartão.
Os nomes dos menus podem mudar um pouco no console do Firebase.

## 1. Criar o projeto
1. Entre em console.firebase.google.com, de preferência com a conta Google da Amanda, e crie um projeto (ex.: `cerena-arte`). O Google Analytics pode ficar desligado.

## 2. Criar o login da Amanda
1. **Authentication > Começar > E-mail/senha > Ativar**.
2. Aba **Users > Adicionar usuário**: e-mail e senha da Amanda.
3. Copie o **User UID** que aparece na linha dela.
4. Aba **Settings > User actions**: desmarque a opção que permite criar contas (sign-up). Assim ninguém mais se cadastra.

## 3. Criar o banco
1. **Firestore Database > Criar banco de dados**, no modo de **produção**. Deixe o nome `(default)`. Região sugerida: `southamerica-east1` (São Paulo). A região não pode ser mudada depois.
2. Aba **Regras**: apague o que estiver lá e cole todo o conteúdo de `firestore.rules`.
3. Troque `COLE_O_UID_AQUI` pelo UID copiado, mantendo as aspas, e clique em **Publicar**.

## 4. Colar a configuração no site
1. **Configurações do projeto > Seus apps > ícone da Web (`</>`)**. Dê um nome e registre, sem marcar o Hosting.
2. Copie `apiKey`, `authDomain`, `projectId` e `appId` para `assets/js/firebase-config.js`.
3. Suba a pasta no GitHub Pages. Esses códigos podem ficar públicos: quem protege os dados são as regras do passo 3.

## 5. Primeiro acesso
1. Abra `seusite/admin/` e entre com o e-mail e a senha da Amanda. O painel copia sozinho o encontro e as fotos que já estão no site.
2. Confira a segurança, com o painel já em uso:
   - Mude as vagas de um encontro e veja se o site muda.
   - Na aba **Regras** do Firestore, abra o simulador (Rules Playground) e teste um `get` em `/quadro_listas/teste` sem autenticação: precisa ser **negado**.
   - Teste também um `get` em `/respostas/teste` sem autenticação: precisa ser **negado**.
   - No mesmo lugar, teste um `create` em `/encontros/teste` sem autenticação: precisa ser **negado**.

## Quando o `firestore.rules` mudar
Atualizar o arquivo no GitHub não muda as regras. É preciso colar o conteúdo novo na aba **Regras**, colocar o UID da Amanda e publicar de novo.

## Bom saber
- Respostas de formulários aparecem no painel na hora, mas não chega aviso por e-mail.
- Os formulários são abertos, então alguém pode mandar respostas falsas. Há uma armadilha para robôs simples; se virar problema, encerre o formulário e ative o App Check no Firebase.
- O que foi feito no modo de teste não vai para o Firebase.
- As fotos ficam no próprio Firestore, já reduzidas, então não é preciso ativar o Storage.
- Limites gratuitos: 1 GB guardado, 50 mil leituras e 20 mil gravações por dia, 10 GB de tráfego por mês. Se o limite do dia acabar, o site avisa e oferece o WhatsApp até o dia seguinte.
- O plano gratuito não faz backup. Guarde as fotos originais.
- Se alguém disser que o painel mostra "Esta conta não tem permissão", o UID nas regras não é o da conta usada.
- A página de links fica no documento `site/links`. Ela usa as mesmas regras, não é preciso mudar nada para editá-la.
