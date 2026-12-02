# EntreFans — encontre fãs perto de você

Rede para fãs encontrarem pessoas com os mesmos interesses (K-pop, anime, games, séries, RPG, livros) perto de onde vivem
e combinarem **rolês** (encontros presenciais ou online).

- **Aplicação hospedada:** https://entrefanspagina-1.websiteseguro.com
- **Repositório (público):** https://github.com/mariaaliceASS/entrefans
- **Banco de dados (export):** [`backend/database/entrefans.sql`](backend/database/entrefans.sql)
- **Conta de teste:** login `demo` (ou `demo@entrefans.com`) · senha `demo12345`

**Tecnologias:** React 18 + React Router 6 + Tailwind (front-end SPA, em JavaScript) · PHP 8 puro com PDO (API, sem frameworks) · MySQL/MariaDB · PHPMailer (envio de e-mail).

---

## Onde está cada requisito

| Requisito | Onde |
|---|---|
| React + React Router | todo o front-end; as rotas ficam em [src/App.jsx](src/App.jsx) |
| AJAX e SPA | todas as telas buscam dados sem recarregar a página; as chamadas passam por [src/api.js](src/api.js) (`fetch`) |
| Banco MySQL com 6 a 8 tabelas + `.sql` | 8 tabelas, ver [backend/database/entrefans.sql](backend/database/entrefans.sql) |
| Login | tela `/login` · `AuthController::login` ([AuthController.php](backend/controllers/AuthController.php)) |
| Recuperação de senha | telas `/esqueci-senha` e `/redefinir-senha?token=…` ([RecuperarSenha.jsx](src/pages/RecuperarSenha.jsx)) · o PHP envia por e-mail um link com token que vale 1 hora |
| Foto do usuário salva em arquivo | Meu Perfil ([FotoUpload.jsx](src/components/FotoUpload.jsx)) · `PerfilController::foto` grava em `backend/uploads/` |
| Cadastro de usuário com validação no front e no back | tela `/cadastro` ([Cadastro.jsx](src/pages/Cadastro.jsx): atributos HTML + função `validar`) · `AuthController::cadastro` valida de novo |
| Termos de serviço, privacidade (LGPD) e plágio | tela `/termos` ([Termos.jsx](src/pages/Termos.jsx)); aceite obrigatório no cadastro |
| Fale conosco com validação e e-mail via PHP | tela `/contato` · [ContatoController.php](backend/controllers/ContatoController.php) grava em `contatos` e envia com [MailService.php](backend/services/MailService.php) |
| Meta tags de autoria/plágio e Open Graph | [index.html](index.html) (`author`, `copyright`, `plagiarism`, `og:*`) + [Seo.jsx](src/components/Seo.jsx), que troca título e `og:` em cada tela pública |
| Detalhe de 1 item, **um único PHP para todos** | [DetalheController.php](backend/controllers/DetalheController.php): `GET /api/detalhe/{fandom\|role\|usuario}/{id}` · telas `/fandom/:id`, `/role/:id`, `/u/:id` |
| Carrinho (n..n) com botão que leva até ele | **Agenda** (`/agenda`): o botão **"Eu topo!"** de um rolê o adiciona à agenda e abre a tela; "Desistir" remove · tabela `chamado_participantes` |
| 2 cadastros simples | **usuários** (`/cadastro`) e **mensagens de contato** (`/contato`) |
| 1 cadastro 1..n | **rolês**: um usuário cria vários rolês (`chamados.usuario_id`) · tela `/roles` |
| 2 cadastros n..n | **interesses do usuário** (`usuario_interesses`, em Meu Perfil) e **seguir pessoas** (`seguidores`); a agenda (`chamado_participantes`) é o terceiro |
| 2 listagens públicas | **Fandoms** (`/fandoms`) e **Mural de rolês** (`/mural`), sem login · [PublicoController.php](backend/controllers/PublicoController.php) |
| Recurso com LLM | botão **"Sugerir bio com IA"** em Meu Perfil · [IaController.php](backend/controllers/IaController.php) chama o Google Gemini |
| Log em arquivo de todas as rotas e ações | [LogService.php](backend/services/LogService.php): uma linha por requisição + as ações (login, cadastro, e-mail, rolês…) em `backend/logs/app-AAAA-MM-DD.log` |
| Arquivo PHP só para a conexão com o banco | [backend/config/database.php](backend/config/database.php) |
| Cabeçalho e rodapé reaproveitados | [Layout.jsx](src/components/Layout.jsx) (cabeçalho + rodapé de todas as telas, tudo em React) |

### Banco de dados (8 tabelas)
| Tabela | Para quê |
|---|---|
| `usuarios` | conta, foto, bio, cidade, localização aproximada e redes sociais (Instagram, TikTok, X, Discord — o contato entre os fãs, já que não há chat) |
| `contatos` | mensagens do Fale conosco |
| `categorias` | Música, Jogos, Livros… |
| `interesses` | temas (K-pop) e itens (BTS); 1..n com categorias; o tema é o "pai" dos itens (`pai_id`) |
| `chamados` | rolês (1..n com usuários) |
| `usuario_interesses` | n..n usuários × interesses |
| `seguidores` | n..n usuários × usuários |
| `chamado_participantes` | n..n usuários × rolês = a agenda (carrinho) |

### Estrutura do código
```
backend/                       API em PHP
  index.php                    ponto de entrada: lista de rotas + chama o controller certo
  core.php                     funções de apoio (responder JSON, consultar o banco, exigir login)
  config/database.php          conexão com o banco (PDO)
  config/config.php            chaves e senhas (não vai para o git; modelo em config.exemplo.php)
  controllers/                 uma classe por assunto (Auth, Perfil, Chamado, Detalhe, Publico, ...)
  services/                    Log, e-mail, localização (OpenStreetMap) e catálogo (APIs externas)
src/                           front-end React
  App.jsx                      rotas (React Router)
  api.js                       AJAX (fetch) + validações
  AuthContext.jsx              usuário logado, disponível para todas as telas
  components/                  Layout (cabeçalho/rodapé), cards, foto, localização, interesses, SEO
  pages/                       uma tela por arquivo
```

---

## Como rodar localmente (XAMPP)

1. Coloque o projeto em `C:\xampp\htdocs\entrefans\entrefans` e ligue o Apache e o MySQL.
2. No phpMyAdmin, crie o banco **`entrefans`** (`utf8mb4_unicode_ci`), selecione-o e **importe** `backend/database/entrefans.sql`.
3. Na pasta `backend/config`, copie `config.exemplo.php` para `config.php` e preencha a chave do Gemini e a conta do Gmail (senha de app). Sem esse arquivo o site funciona, mas a IA fica indisponível e os e-mails vão para `backend/logs/emails.log` (as chaves não vão no zip nem no git por segurança).
4. O PHPMailer já vem em `backend/vendor` (no zip). Pelo git, rode `composer install` na pasta `backend`.
5. Na raiz do projeto: `npm install` e `npm run dev` → http://localhost:5173
   (o Vite repassa `/api` e `/uploads` para o Apache em `localhost:8080`; se for outra porta, ajuste [vite.config.js](vite.config.js)).

Se o envio de e-mail falhar, o conteúdo fica gravado em `backend/logs/emails.log` (dá para copiar dali o link de recuperação de senha).

## Como ver os logs (demonstração)
Use o sistema (entrar, abrir um rolê, topar, mandar contato…) e abra `backend/logs/app-AAAA-MM-DD.log`:
```
[2026-12-02 15:31:17] ::1 usuario=1 ACAO login_ok {"login":"demo"}
[2026-12-02 15:31:17] ::1 usuario=1 POST /auth/login -> AuthController::login | 200 | 120ms
[2026-12-02 15:31:18] ::1 usuario=1 ACAO role_topei {"id":"5"}
[2026-12-02 15:31:18] ::1 usuario=1 POST /roles/5/topo -> ChamadoController::topar | 200 | 9ms
[2026-12-02 15:31:21] ::1 usuario=1 POST /contato -> ContatoController::enviar | 400 | 3ms | Informe seu nome.
```
Cada linha traz data/hora, IP, usuário logado, rota, função executada, status HTTP, tempo e a mensagem de erro (se houver). Senhas e tokens nunca são gravados.

## Hospedagem (Locaweb)
- **Deploy automático:** a cada `git push` na `main`, o GitHub Actions ([.github/workflows/deploy.yml](.github/workflows/deploy.yml)) roda `npm run build` e envia por FTP a pasta `dist/` para `public_html` e o `backend/` para `public_html/backend`. Host, usuário e senha do FTP ficam nos *Secrets* do repositório, nunca no código.
- Ficam só no servidor (o deploy não sobrescreve): `backend/config/config.php`, `backend/config/database.php` (dados do banco da Locaweb), `uploads/` e `logs/`.
- **HTTPS:** o domínio próprio não tem certificado, então o [public/.htaccess](public/.htaccess) redireciona todo acesso para o endereço SSL compartilhado da Locaweb.
- Banco: importar `entrefans.sql` no phpMyAdmin da hospedagem.

Antes do build, confira o arquivo [`.env`](.env) (`VITE_AUTOR` e `VITE_SITE_URL`): os valores entram nas meta tags de autoria e Open Graph.

## Segurança e privacidade
- PDO com prepared statements (contra SQL injection); senhas com `password_hash`; sessão em cookie HttpOnly.
- Todos os dados são validados de novo no PHP, mesmo os já validados no React.
- Upload: o PHP confere o tipo real do arquivo, limita a 5 MB e salva com nome aleatório.
- **Localização aproximada:** o ponto é arredondado para ~1 km antes de ser gravado; a API nunca devolve coordenadas, só a cidade e a faixa de distância ("a menos de 2 km").
- Visitantes sem login veem só o primeiro nome e a cidade de quem criou o rolê.
