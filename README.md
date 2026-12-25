
<p align="center">
  <img src="front/public/cwmystats-logo.png" alt="CWMyStats" width="320">
</p>

<h1 align="center">CWMyStats</h1>

<p align="center">
  Codewars Statistics & Analytics Dashboard
</p>

<p align="center">
  <a href="https://cwmystats-frontend.onrender.com">Live Demo / Acessar aplicação</a>
  ·
  <a href="#english">English</a>
  ·
  <a href="#portugues">Português</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Node.js-339933?style=flat&logo=node.js&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/Redis-DC382D?style=flat&logo=redis&logoColor=white" alt="Redis">
  <img src="https://img.shields.io/badge/Prisma-2D3748?style=flat&logo=prisma&logoColor=white" alt="Prisma">
</p>

---

<a id="english"></a>

## 🇺🇸 English

### About

CWMyStats is an independent analytics dashboard that transforms your [Codewars](https://www.codewars.com/) challenge history into interactive charts and statistics.

Explore your programming activity, preferred languages, difficulty progression and most practiced topics.

**Live application:** https://cwmystats-frontend.onrender.com

### Features

- Monthly programming activity.
- Daily activity heatmap covering the last 12 weeks.
- Programming language distribution.
- Kata difficulty distribution by Kyu.
- Programming language evolution over time.
- Difficulty comparison by language.
- Most practiced topics and tags.
- Topic evolution over time.
- Average difficulty by topic and language.
- Interactive cross-analysis by period, language, Kyu and tag.
- PNG and PDF export.
- English and Brazilian Portuguese localization.
- Responsive interface.

### How to interpret the statistics

In cross-analysis, a kata completed in multiple languages is counted only once.

Language-specific charts count each language separately. A kata may also belong to multiple tags, so tag totals can exceed the number of unique completed challenges.

Average difficulty considers ranked challenges from 1 to 8 Kyu. Lower values represent greater difficulty.

### Architecture

```mermaid
flowchart TD
    U[User] --> F[React Frontend]
    F --> A[Node.js / Express API]
    A --> R[Redis / BullMQ]
    R --> W[Background Workers]
    W --> C[Codewars API]
    W --> D[(PostgreSQL / Supabase)]
    A --> D
    D --> A
    A --> F
```

### Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Visualization | Recharts |
| Localization | react-i18next |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL, Prisma ORM |
| Background processing | Redis, BullMQ |
| Testing | Node.js Test Runner, PGlite, k6 |
| Code quality | TypeScript, Oxlint |
| Hosting | Render, Supabase |

### Data processing

When a user is searched:

1. The API checks whether valid statistics are already available.
2. If necessary, an asynchronous import job is created.
3. Background workers retrieve completed challenges using API pagination.
4. Challenge metadata, programming languages, difficulty levels and tags are stored in PostgreSQL.
5. Once the import is completed, statistics become available to the frontend.

The application implements:

- Asynchronous background processing.
- Duplicate job prevention.
- Controlled worker concurrency.
- Automatic retries with exponential backoff.
- Pagination of Codewars API responses.
- Reuse of previously imported challenge metadata.
- Database indexes.
- SQL-based aggregation.
- Rate limiting.

### Data retention

Successfully imported user statistics remain valid for 24 hours.

A scheduled PostgreSQL cleanup runs every 15 minutes to remove expired, completed user imports and their associated completion records.

Shared challenge metadata and tags are preserved to reduce unnecessary requests to the Codewars API.

### Performance testing

The application was evaluated using automated integration tests and local load tests with k6.

| Test | Result |
| --- | --- |
| Integration tests | 5/5 passed |
| Simulated large user import | 11,001 katas |
| Concurrent requests | 50/50 successful |
| Sustained load test | 121/121 successful |
| Sustained request rate | Approximately 1 request/s |
| Sustained load p95 latency | 341.69 ms |
| Concurrent load p95 latency at 50 VUs | 3.77 s |

The large import test used a mocked Codewars API, an isolated test database and local Redis queues.

The load tests were performed locally against the backend connected to Supabase. These results do not represent guaranteed production capacity on Render.

### Running locally

#### Requirements

- Node.js 24 recommended.
- npm.
- Docker and Docker Compose.
- PostgreSQL database.

#### 1. Install dependencies and start Redis

```bash
git clone https://github.com/IsackPerovano/cwmystats-node.git
cd cwmystats-node

docker compose up -d redis

npm ci --prefix back
npm ci --prefix front
```

#### 2. Configure the backend

Create a `back/.env` file:

```dotenv
DATABASE_URL="postgresql://user:password@localhost:5432/cwmystats"
DIRECT_URL="postgresql://user:password@localhost:5432/cwmystats"
REDIS_URL="redis://localhost:6379"
FRONTEND_URL="http://localhost:5173"
PORT=3000
```

Replace the example credentials with your own.

Never commit environment files containing credentials.

#### 3. Prepare the database

For an empty development database:

```bash
cd back
npx prisma db push
npx prisma generate
npm run dev
```

For an existing database requiring the updated schema, review the SQL scripts in `back/sql/` before applying them.

The API runs at `http://localhost:3000`.

The workers run within the same backend process.

#### 4. Configure and start the frontend

In another terminal, from the repository root:

```bash
cd front
npm run dev
```

Optionally, create `front/.env`:

```dotenv
VITE_API_URL=http://localhost:3000
```

Open http://localhost:5173.

### API endpoints

Both endpoints accept JSON through HTTP POST requests.

| Endpoint | Description |
| --- | --- |
| `/pesquisar` | Retrieve available statistics or enqueue a user import |
| `/pesquisar/dinamica` | Retrieve filtered statistics |

#### Search user

```json
{
  "username": "your_username"
}
```

Expected responses:

- `200 OK`: valid statistics are available in `con`.
- `202 Accepted`: import requested; statistics may not yet be available.
- `400 Bad Request`: invalid input.
- `429 Too Many Requests`: rate limit exceeded.

#### Dynamic analysis

```json
{
  "username": "your_username",
  "filtros": {
    "periodo": "JAN-2025",
    "language": "python",
    "rank": 6,
    "tag": "Algorithms"
  }
}
```

All filters are optional.

The response contains filtered statistics in `conDin`.

#### Rate limits

| Endpoint | Requests per IP |
| --- | --- |
| `/pesquisar` | 10 per minute |
| `/pesquisar/dinamica` | 60 per minute |

### Tests and code quality

From the repository root:

```bash
npm run build --prefix back
npm run lint --prefix back
npm test --prefix back

npm run build --prefix front
npm run lint --prefix front
```

Redis must be running before executing the backend integration tests.

Load testing scripts are available in `back/test/performance/`.

### Deployment

| Service | Platform |
| --- | --- |
| Frontend | Render Static Site |
| Backend | Render Web Service |
| Redis-compatible storage | Render Key Value |
| PostgreSQL | Supabase |

The application currently runs on free-tier infrastructure.

The backend may experience cold starts after inactivity. Redis storage does not provide persistent job storage on the selected free plan.

### Author

**Isack Perovano**

[GitHub](https://github.com/IsackPerovano)

---

<a id="portugues"></a>

## 🇧🇷 Português

### Sobre

O CWMyStats é um dashboard independente de análise que transforma o histórico de desafios do [Codewars](https://www.codewars.com/) em gráficos interativos e estatísticas.

Explore sua atividade de programação, linguagens preferidas, evolução de dificuldade e temas mais praticados.

**Aplicação disponível em:** https://cwmystats-frontend.onrender.com

### Funcionalidades

- Atividade mensal de programação.
- Calendário de atividade diária das últimas 12 semanas.
- Distribuição por linguagem de programação.
- Distribuição de dificuldade por Kyu.
- Evolução das linguagens ao longo do tempo.
- Comparação de dificuldade por linguagem.
- Temas e tags mais praticados.
- Evolução dos assuntos ao longo do tempo.
- Dificuldade média por tema e linguagem.
- Análise cruzada por período, linguagem, Kyu e tag.
- Exportação em PNG e PDF.
- Interface em inglês e português brasileiro.
- Interface responsiva.

### Como interpretar as estatísticas

Na análise cruzada, um kata resolvido em múltiplas linguagens é contabilizado apenas uma vez.

Nos gráficos por linguagem, cada linguagem é contabilizada separadamente. Um kata também pode possuir múltiplas tags, de modo que a soma das tags pode superar o total de desafios únicos concluídos.

O Kyu médio considera desafios classificados de 1 a 8. Quanto menor o Kyu, maior a dificuldade.

### Arquitetura

```mermaid
flowchart TD
    U[Usuario] --> F[Frontend React]
    F --> A[API Node.js / Express]
    A --> R[Redis / BullMQ]
    R --> W[Workers em segundo plano]
    W --> C[API Codewars]
    W --> D[(PostgreSQL / Supabase)]
    A --> D
    D --> A
    A --> F
```

### Tecnologias utilizadas

| Camada | Tecnologias |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Visualização | Recharts |
| Internacionalização | react-i18next |
| Backend | Node.js, Express, TypeScript |
| Banco de dados | PostgreSQL, Prisma ORM |
| Processamento assíncrono | Redis, BullMQ |
| Testes | Node.js Test Runner, PGlite, k6 |
| Qualidade de código | TypeScript, Oxlint |
| Hospedagem | Render, Supabase |

### Processamento dos dados

Ao pesquisar um usuário:

1. A API verifica se existem estatísticas válidas armazenadas.
2. Caso necessário, um job de importação assíncrona é criado.
3. Os workers recuperam os desafios concluídos utilizando a paginação da API do Codewars.
4. Os metadados dos desafios, linguagens, dificuldades e tags são armazenados no PostgreSQL.
5. Após a conclusão da importação, as estatísticas ficam disponíveis no frontend.

A aplicação implementa:

- Processamento assíncrono em segundo plano.
- Prevenção de jobs duplicados.
- Controle de concorrência dos workers.
- Novas tentativas automáticas com espera exponencial.
- Paginação da API do Codewars.
- Reaproveitamento de metadados previamente importados.
- Índices no banco de dados.
- Agrupamentos e agregações utilizando SQL.
- Limitação de requisições.

### Retenção de dados

As estatísticas dos usuários importados com sucesso permanecem válidas por 24 horas.

Uma rotina agendada no PostgreSQL é executada a cada 15 minutos para remover importações concluídas e expiradas, juntamente com seus registros de conclusão associados.

Os metadados compartilhados dos desafios e suas tags são preservados, reduzindo requisições desnecessárias à API do Codewars.

### Testes de desempenho

A aplicação foi avaliada por meio de testes automatizados de integração e testes locais de carga utilizando k6.

| Teste | Resultado |
| --- | --- |
| Testes de integração | 5/5 aprovados |
| Importação simulada de usuário grande | 11.001 katas |
| Requisições simultâneas | 50/50 bem-sucedidas |
| Teste de carga contínua | 121/121 bem-sucedidas |
| Taxa de carga contínua | Aproximadamente 1 requisição/s |
| Latência p95 em carga contínua | 341,69 ms |
| Latência p95 com 50 VUs | 3,77 s |

O teste de importação em grande volume utilizou uma API simulada do Codewars, um banco de testes isolado e filas Redis locais.

Os testes de carga foram realizados localmente contra o backend conectado ao Supabase. Esses resultados não representam uma garantia de capacidade em produção no Render.

### Executar localmente

#### Requisitos

- Node.js 24 recomendado.
- npm.
- Docker e Docker Compose.
- Banco de dados PostgreSQL.

#### 1. Instalar dependências e iniciar o Redis

```bash
git clone https://github.com/IsackPerovano/cwmystats-node.git
cd cwmystats-node

docker compose up -d redis

npm ci --prefix back
npm ci --prefix front
```

#### 2. Configurar o backend

Crie um arquivo `back/.env`:

```dotenv
DATABASE_URL="postgresql://usuario:senha@localhost:5432/cwmystats"
DIRECT_URL="postgresql://usuario:senha@localhost:5432/cwmystats"
REDIS_URL="redis://localhost:6379"
FRONTEND_URL="http://localhost:5173"
PORT=3000
```

Substitua as credenciais de exemplo pelas suas credenciais.

Nunca envie arquivos de ambiente contendo credenciais ao GitHub.

#### 3. Preparar o banco de dados

Para um banco de desenvolvimento vazio:

```bash
cd back
npx prisma db push
npx prisma generate
npm run dev
```

Para um banco existente que necessite da atualização do esquema, revise os scripts SQL presentes em `back/sql/` antes de executá-los.

A API estará disponível em `http://localhost:3000`.

Os workers são executados no mesmo processo do backend.

#### 4. Configurar e iniciar o frontend

Em outro terminal, partindo da raiz do repositório:

```bash
cd front
npm run dev
```

Opcionalmente, crie `front/.env`:

```dotenv
VITE_API_URL=http://localhost:3000
```

Acesse http://localhost:5173.

### Endpoints da API

Ambas as rotas recebem JSON utilizando requisições HTTP POST.

| Endpoint | Descrição |
| --- | --- |
| `/pesquisar` | Retorna estatísticas disponíveis ou enfileira uma importação |
| `/pesquisar/dinamica` | Retorna estatísticas filtradas |

#### Pesquisa de usuário

```json
{
  "username": "seu_usuario"
}
```

Respostas esperadas:

- `200 OK`: estatísticas válidas disponíveis em `con`.
- `202 Accepted`: importação solicitada; as estatísticas podem ainda não estar disponíveis.
- `400 Bad Request`: dados de entrada inválidos.
- `429 Too Many Requests`: limite de requisições excedido.

#### Análise dinâmica

```json
{
  "username": "seu_usuario",
  "filtros": {
    "periodo": "JAN-2025",
    "language": "python",
    "rank": 6,
    "tag": "Algorithms"
  }
}
```

Todos os filtros são opcionais.

A resposta contém as estatísticas filtradas em `conDin`.

O período utiliza a abreviação do mês em inglês, independentemente do idioma escolhido na interface.

#### Limites de requisições

| Endpoint | Requisições por IP |
| --- | --- |
| `/pesquisar` | 10 por minuto |
| `/pesquisar/dinamica` | 60 por minuto |

### Testes e qualidade de código

Execute os comandos abaixo a partir da raiz do projeto:

```bash
npm run build --prefix back
npm run lint --prefix back
npm test --prefix back

npm run build --prefix front
npm run lint --prefix front
```

O Redis deve estar em execução antes dos testes de integração do backend.

Os scripts de teste de carga estão disponíveis em `back/test/performance/`.

### Hospedagem

| Serviço | Plataforma |
| --- | --- |
| Frontend | Render Static Site |
| Backend | Render Web Service |
| Armazenamento compatível com Redis | Render Key Value |
| PostgreSQL | Supabase |

Atualmente, a aplicação utiliza infraestrutura gratuita.

O backend pode apresentar inicialização demorada após períodos de inatividade. O armazenamento Redis não possui persistência de jobs no plano gratuito selecionado.

### Autor

**Isack Perovano**

[GitHub](https://github.com/IsackPerovano)

---

<p align="center">
  Developed by Isack Perovano · Desenvolvido por Isack Perovano
</p>

<p align="center">
  Independent project — Not affiliated with Codewars.
</p>
