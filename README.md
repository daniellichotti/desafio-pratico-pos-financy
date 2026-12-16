# Financy

Aplicação FullStack de gerenciamento de finanças desenvolvida como desafio prático da pós-graduação Tech360 (Rocketseat).

Permite criar uma conta, fazer login e organizar as finanças com transações (entradas e saídas) e categorias.
Cada usuário vê e gerencia apenas os próprios dados.

| Pasta | Conteúdo |
|---|---|
| [`backend/`](./backend) | API GraphQL (Back-end) |
| [`frontend/`](./frontend) | Aplicação React (Front-end) |

## Checklist do desafio

### Back-end

- [x] O usuário pode criar uma conta e fazer login
- [x] O usuário pode ver e gerenciar apenas as transações e categorias criadas por ele
- [x] Deve ser possível criar uma transação
- [x] Deve ser possível deletar uma transação
- [x] Deve ser possível editar uma transação
- [x] Deve ser possível listar todas as transações
- [x] Deve ser possível criar uma categoria
- [x] Deve ser possível deletar uma categoria
- [x] Deve ser possível editar uma categoria
- [x] Deve ser possível listar todas as categorias

### Front-end

- [x] O usuário pode criar uma conta e fazer login
- [x] O usuário pode ver e gerenciar apenas as transações e categorias criadas por ele
- [x] Deve ser possível criar uma transação
- [x] Deve ser possível deletar uma transação
- [x] Deve ser possível editar uma transação
- [x] Deve ser possível listar todas as transações
- [x] Deve ser possível criar uma categoria
- [x] Deve ser possível deletar uma categoria
- [x] Deve ser possível editar uma categoria
- [x] Deve ser possível listar todas as categorias
- [x] É obrigatória a criação de uma aplicação React usando GraphQL para consultas na API e Vite como bundler
- [x] Siga o mais fielmente possível o layout do Figma

### Requisitos gerais

- [x] `.env.example` com as chaves exigidas em `backend/` e `frontend/`
- [x] CORS habilitado na API
- [x] TypeScript, GraphQL, Prisma e SQLite no back-end; TypeScript, React, Vite e GraphQL no front-end

## Tecnologias

- **Back-end:** TypeScript, Express, Apollo Server, TypeGraphQL, Prisma, SQLite, JWT, bcryptjs, Vitest, Supertest
- **Front-end:** TypeScript, React, Vite, Apollo Client, React Router, Zustand, TailwindCSS, shadcn/ui (Radix), Lucide, Sonner, Vitest
- **Infra:** Docker, Docker Compose, Nginx

## Como rodar

Pré-requisito: Node.js 22+.

### 1. API (`backend/`)

```bash
cd backend
cp .env.example .env        # preencha o JWT_SECRET
npm install
npm run migrate             # cria o banco SQLite e aplica as migrations
npm run dev                 # http://localhost:4000/graphql
```

### 2. Web (`frontend/`)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev                 # http://localhost:5173
```

### Com Docker

Pré-requisito: Docker com Compose. Na raiz do projeto:

```bash
JWT_SECRET=um-segredo-forte docker compose up --build
```

- Web: http://localhost:8080
- API: http://localhost:4000/graphql

A API aplica as migrations ao subir. O banco SQLite e os avatares ficam nos volumes `api-data` e `api-uploads`,
então os dados continuam lá entre reinícios (`docker compose down -v` apaga tudo). Sem `JWT_SECRET`, o compose
usa um segredo padrão, que serve só para testar localmente.

## Extras

Além do que o desafio pede, foram adicionados:

- **Upload de avatar:** na página de perfil, o botão de câmera envia uma foto (PNG, JPG ou WEBP). O front
  recorta e reduz a imagem para 256×256 antes de enviar; a API valida tipo e tamanho (máx. 2 MB), salva em
  disco e serve em `/uploads`. O avatar aparece no header e no perfil, com as iniciais como fallback.
- **Testes automatizados:**
  - **API** (`cd backend && npm test`): testes de integração com Vitest + Supertest que sobem a API GraphQL
    completa contra um banco SQLite separado (`prisma/test.db`, recriado pelas migrations a cada execução).
    Cobrem cadastro/login, `me`, CORS, CRUD de categorias e transações, isolamento de dados entre usuários
    e upload/remoção de avatar.
  - **Web** (`cd frontend && npm test`): testes unitários com Vitest das funções de formatação de valores e
    datas, máscara do input de valor, iniciais, URL do avatar e estatísticas de categorias.
- **Docker:** Dockerfile multi-stage da API (Node 22, rodando como usuário não-root) e do front (build com Vite
  servido por Nginx não-root, com fallback de rotas do SPA), orquestrados pelo `docker-compose.yml`.

## Variáveis de ambiente

**backend/.env**

| Variável | Descrição |
|---|---|
| `JWT_SECRET` | Segredo usado para assinar os tokens JWT |
| `DATABASE_URL` | URL do banco SQLite (ex.: `file:./dev.db`) |
| `PORT` | Porta HTTP da API (padrão `4000`) |
| `FRONTEND_URL` | Origem liberada no CORS (padrão `http://localhost:5173`) |
| `UPLOAD_DIR` | Pasta onde os avatares são salvos (padrão `uploads`) |

**frontend/.env**

| Variável | Descrição |
|---|---|
| `VITE_BACKEND_URL` | URL do endpoint GraphQL da API (ex.: `http://localhost:4000/graphql`) |

## API GraphQL

| Tipo | Operação | Descrição |
|---|---|---|
| Mutation | `register(data)` | Cria a conta e retorna `{ token, user }` |
| Mutation | `login(data)` | Autentica e retorna `{ token, user }` |
| Query | `me` | Usuário logado |
| Mutation | `updateUser(data)` | Atualiza o nome do usuário logado |
| Mutation | `updateAvatar(image)` / `removeAvatar` | Envia (imagem em data URL base64) ou remove o avatar |
| Query | `listCategories` | Categorias do usuário logado |
| Mutation | `createCategory(data)` / `updateCategory(id, data)` / `deleteCategory(id)` | CRUD de categorias |
| Query | `listTransactions` | Transações do usuário logado, da mais recente para a mais antiga |
| Mutation | `createTransaction(data)` / `updateTransaction(id, data)` / `deleteTransaction(id)` | CRUD de transações |

Com exceção de `register` e `login`, todas as operações exigem o header `Authorization: Bearer <token>`.

## Decisões

- **Isolamento por usuário:** toda consulta e alteração filtra por `userId` do token. Acessar um registro de
  outro usuário retorna "não encontrado", e uma transação só pode usar categorias do próprio usuário.
- **Valores em centavos:** `amount` é um inteiro em centavos, evitando erros de arredondamento de ponto flutuante.
- **Excluir categoria:** sempre permitido; as transações dela são mantidas e ficam "Sem categoria"
  (`onDelete: SetNull`), sem perda de histórico financeiro.
- **Datas:** a data da transação é salva à meia-noite UTC e exibida em UTC, para não mudar de dia por fuso horário.
- **Resumos, filtros e paginação no front:** o dashboard, os cards de categorias e os filtros/paginação de
  transações são calculados no front a partir das listagens, mantendo a API com o CRUD pedido no desafio.
- **Lembrar-me:** marcado, a sessão fica no `localStorage`; desmarcado, no `sessionStorage` (termina ao fechar o navegador).

## Licença

[MIT](./LICENSE)
