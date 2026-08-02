COMPOSE := docker compose
COMPOSE_PROD := docker compose -f docker-compose.prod.yml

.PHONY: up down build logs ps sh console test lint mongo deps prod-build prod-up prod-down

# ---------------------------------------------------------------------------
# Tudo em container: o projeto nao depende de Ruby nem de Node no host.
#
# Nao ha alvos de execucao no host. O membro do replica set do Mongo se anuncia
# como "mongo:27017", nome que so resolve dentro da rede do compose, e uma
# conexao direta a partir do host nao da topologia de replica set — ou seja, sem
# transacao, que e justamente o que o grafo de follows vai precisar.

up:              ## Sobe Mongo, Redis, API, worker e front
	$(COMPOSE) up -d

down:
	$(COMPOSE) down

build:
	$(COMPOSE) build

logs:
	$(COMPOSE) logs -f

ps:
	$(COMPOSE) ps

sh:              ## Shell no container da API
	$(COMPOSE) exec api bash

console:
	$(COMPOSE) exec api bin/rails console

mongo:           ## mongosh no container do banco
	$(COMPOSE) exec mongo mongosh twitter_development

# Instala o node_modules no HOST. A aplicacao nao precisa dele — quem roda e o
# container, que traz o seu proprio. Isso aqui e para o editor: o servidor de
# TypeScript roda no host e, sem os pacotes em disco, nao resolve `@types/node`
# nem `vite/client`, e o tsconfig fica cheio de erro falso.
#
# Roda em container para nao exigir Node no host, e usa o mesmo package-lock.json
# do build da imagem. O .dockerignore ja exclui node_modules do contexto, entao
# nada disso vaza para as imagens.
deps:            ## node_modules no host, so para o editor (nao precisa para rodar)
	docker run --rm -v "$(PWD)":/app -w /app -e CI=true node:22-slim \
	  bash -c 'npm ci && chown -R $(shell id -u):$(shell id -g) node_modules'

# O WORKDIR do container web e apps/app-web, entao valem os scripts do
# workspace (build/lint) e nao os atalhos web:* da raiz.
test:            ## RSpec no container + build do front
	$(COMPOSE) exec api bundle exec rspec
	$(COMPOSE) run --rm --no-deps web npm run build

lint:
	$(COMPOSE) exec api bundle exec rubocop
	$(COMPOSE) run --rm --no-deps web npm run lint

# ---------------------------------------------------------------------------
# Imagens de producao. Exigem SECRET_KEY_BASE e JWT_SECRET no ambiente:
#   export SECRET_KEY_BASE=$$(openssl rand -hex 64) JWT_SECRET=$$(openssl rand -hex 32)

prod-build:
	$(COMPOSE_PROD) build

prod-up:         ## Front em http://localhost:8081 (nginx faz proxy de /api)
	$(COMPOSE_PROD) up -d --build

prod-down:
	$(COMPOSE_PROD) down
