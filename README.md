<p align="center">
  <img src="front/public/cwmystats-logo.png" alt="CWMyStats" width="320">
</p>

# CWMyStats

O CWMyStats transforma o histórico de desafios do [Codewars](https://www.codewars.com/) em gráficos de atividade, linguagens e dificuldade. Pesquise um usuário e combine filtros para responder a perguntas como **“Quantos katas de algoritmos resolvi em Python em janeiro?”**

## O que você pode explorar

- **Atividade** — acompanhe as resoluções por mês e veja um calendário das últimas 12 semanas.
- **Linguagens e dificuldade** — compare as linguagens mais usadas e a distribuição dos desafios por Kyu.
- **Temas** — descubra as tags mais frequentes e compare o Kyu médio por linguagem e tema.
- **Análise cruzada** — combine mês e ano, linguagem, Kyu e tag. Cada filtro é opcional e os gráficos da análise são atualizados a cada alteração.

A interface começa em inglês. Você pode escolher português brasileiro no cabeçalho. O navegador salva a preferência localmente.

### Como interpretar os totais

Na análise cruzada, um kata resolvido em duas linguagens conta uma vez. Nos gráficos por linguagem, ele aparece em ambas. Da mesma forma, um kata pode aparecer em várias tags, por isso a soma das tags pode superar o total de desafios.

O Kyu médio considera apenas desafios classificados de 1 a 8, com o mesmo peso para cada kata. Quanto menor o Kyu, maior a dificuldade.

## Como funciona

| Camada | Tecnologias | Responsabilidade |
| --- | --- | --- |
| [Frontend](front/src) | React, TypeScript, Vite, Tailwind CSS, Recharts e react-i18next | Pesquisa, gráficos, filtros e idiomas |
| [API](back/src) | Node.js, Express e TypeScript | Receber pesquisas e consultar estatísticas |
| [Processamento](back/src/Worker) | BullMQ e Redis | Buscar dados do Codewars e atualizar os registros em segundo plano |
| [Banco de dados](back/prisma/schema.prisma) | PostgreSQL e Prisma | Armazenar desafios e executar filtros e agrupamentos |

**Na primeira pesquisa**, a API devolve os dados já armazenados e enfileira a atualização. Se ainda não houver estatísticas, aguarde o processamento e pesquise novamente. Alterar filtros consulta apenas os dados armazenados.

A importação atual busca somente a primeira página de desafios concluídos da API do Codewars. Perfis com várias páginas podem apresentar um histórico parcial.

## Executar localmente

Use Node.js 22.12 ou superior da série 22, npm, Docker Compose e um banco PostgreSQL de desenvolvimento. O [Compose](compose.yaml) inicia apenas o Redis. O PostgreSQL pode ser local ou hospedado, por exemplo, no Supabase.

### 1. Preparar os serviços

Na raiz do repositório, inicie o Redis e instale as dependências de cada aplicação.

```sh
docker compose up -d redis
npm ci --prefix back
npm ci --prefix front
```

Crie `back/.env` com a conexão do seu banco. Substitua os valores de exemplo pelas suas credenciais.

```dotenv
DATABASE_URL="postgresql://usuario:senha@localhost:5432/cwmystats"
```

Se o provedor usar um pool de conexões, você também pode definir `DIRECT_URL` para a conexão direta usada pela CLI do Prisma. Mantenha o arquivo `.env` fora do controle de versão.

### 2. Preparar o banco e iniciar a API

Em um banco de desenvolvimento vazio, use `prisma db push` para criar as tabelas. Se o banco já estiver de acordo com o esquema, pule essa linha.

```sh
cd back
npx prisma db push
npx prisma generate
npm run dev
```

A API escuta em `http://localhost:3000` e inicia os workers no mesmo processo. O Redis deve estar acessível em `localhost:6379`.

### 3. Iniciar a interface

Em outro terminal, volte à raiz do projeto e inicie o Vite.

```sh
cd front
npm run dev
```

Acesse [localhost:5173](http://localhost:5173). A configuração de CORS da API permite essa origem. Se o Vite escolher outra porta, libere a porta 5173 e reinicie o frontend.

## API

As duas rotas recebem JSON por `POST`.

| Rota | Corpo da requisição | Resposta |
| --- | --- | --- |
| `/pesquisar` | `{"username":"seu_usuario"}` | `202` com as estatísticas em `con`, que pode ser `null` na primeira busca |
| `/pesquisar/dinamica` | `username` e objeto opcional `filtros` | `200` com total, Kyu médio e agrupamentos em `conDin` |

Esta consulta combina os quatro filtros para um perfil já importado.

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

Omita qualquer filtro para incluir todos os seus valores. O período usa a abreviação do mês em inglês e o ano, independentemente do idioma da interface.

## Verificações

Execute os comandos abaixo a partir da raiz do projeto.

```sh
npm run lint --prefix front
npm run build --prefix front
cd back
npx tsc --noEmit
```

O build do frontend também verifica os tipos TypeScript.

## Autor

[Isack Perovano no GitHub](https://github.com/IsackPerovano)
