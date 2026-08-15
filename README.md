# Twitter Feed

Monorepo do exercicio de design do feed do Twitter/X: publicacao de tweets e
home timeline com fan-out, cache e filas. MongoDB desde o primeiro commit —
nao ha ActiveRecord, migrations nem schema em lugar nenhum.

| App | Stack | Porta |
| --- | --- | --- |
| [apps/app-web](apps/app-web/) | Vite + React 19 + TypeScript | 5175 |
| [apps/app-api](apps/app-api/) | Rails 8 API-only + MongoDB + Redis + Sidekiq | 3002 |

O desenho por tras das escolhas esta em [docs/architecture.md](docs/architecture.md).

## Rodando

Tudo em container: nao exige Ruby nem Node no host.

```bash
make up     # Mongo, Redis, API, worker e front
```

- Front: <http://localhost:5175>
- API: <http://localhost:3002>
- Painel do Sidekiq: <http://localhost:3002/sidekiq>

As portas sao altas de proposito, para nao colidir com o Mongo/Redis da maquina
nem com o projeto vizinho. Para mudar alguma, `cp .env.example .env` e edite.

O codigo entra nos containers por bind mount, entao editar no host recarrega
dentro do container — tanto o reload do Rails quanto o HMR do Vite.

```bash
make deps      # node_modules no host (so para o editor; ver abaixo)
make logs      # segue os logs de todos os servicos
make sh        # bash no container da API
make console   # rails console
make mongo     # mongosh no banco de desenvolvimento
make test      # RSpec no container + build do front
make lint      # rubocop + oxlint
make down      # derruba tudo
```

Sem `make`: `docker compose up -d`, `docker compose logs -f`,
`docker compose exec api bundle exec rspec`.

### Dependencias no host, so para o editor

A aplicacao nao precisa de `node_modules` no host — quem roda e o container,
que traz o seu proprio em `/app/node_modules` (fora do bind mount, de proposito:
binarios compilados para o container nao devem ser encobertos pelos do host).

Mas o servidor de TypeScript do editor roda no host, e sem os pacotes em disco
ele nao resolve `@types/node` nem `vite/client` — o `tsconfig.app.json` e o
`tsconfig.node.json` aparecem com *"Cannot find type definition file"* mesmo
estando corretos. Uma vez por clone:

```bash
make deps
```

Roda `npm ci` dentro de um container (nao exige Node no host) com o mesmo
`package-lock.json` do build da imagem. O `.dockerignore` exclui `node_modules`
do contexto, entao isso nao afeta as imagens.

O mesmo vale para o Ruby: o LSP no host nao enxerga as gems, que vivem em
`/usr/local/bundle` dentro da imagem.

### Imagens de producao

Os dois Dockerfiles sao multi-estagio. O alvo `production` da API sai sem gems
de dev e sem toolchain de compilacao, e roda como usuario nao-root; o do front
e um nginx servindo o bundle estatico e repassando `/api` para a API — o mesmo
papel que o proxy do Vite cumpre em desenvolvimento.

```bash
export SECRET_KEY_BASE=$(openssl rand -hex 64) JWT_SECRET=$(openssl rand -hex 32)
make prod-up     # front em http://localhost:8081
make prod-down
```

O `docker-compose.prod.yml` desliga `force_ssl` porque nao ha TLS terminando na
frente dele. Numa infra real, com load balancer HTTPS, remova
`RAILS_ASSUME_SSL`/`RAILS_FORCE_SSL` e deixe o padrao (ligado).

### Por que so em container

O Mongo sobe como replica set de no unico ate em desenvolvimento, porque
transacao multi-documento nao existe em `mongod` standalone — e a escrita dupla
do grafo de follows depende dela.

O membro do replica set se anuncia como `mongo:27017`, nome que so resolve
dentro da rede do compose. Uma conexao a partir do host exigiria
`directConnection=true`, o que devolve topologia `Single` e portanto nenhuma
transacao. Dai a decisao de nao manter um caminho de execucao no host.

Para inspecionar o banco de fora, o cliente basta:

```bash
mongosh --port 27020 --eval 'db.getMongo().getDBNames()'                 # porta publicada
docker compose exec mongo mongosh --quiet --eval 'rs.status().myState'   # 1 = PRIMARY
```

## Estado atual

Infraestrutura, boot, pontos de extensao e os cinco modelos (`users`,
`usernames`, `tweets`, `following`, `followers`) com validacoes, indices e
chaves de shard. A autenticacao, os endpoints e o `FanoutJob` ainda nao existem
— os lugares onde eles entram estao marcados em
[config/routes.rb](apps/app-api/config/routes.rb) e na secao "Estado do codigo"
de [docs/architecture.md](docs/architecture.md).

A `/home` ja e a home do Twitter — nav lateral, composer de 280 caracteres e
feed com scroll infinito por cursor — mas rodando sobre dados de mentira,
isolados em `features/timeline/api.ts`. O material do exercicio (requisitos e o
diagrama do fan-out) ficou na coluna da direita.

O design system do front esta em
[apps/app-web/src/styles/tokens.css](apps/app-web/src/styles/tokens.css).
