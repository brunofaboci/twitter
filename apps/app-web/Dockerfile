# syntax=docker/dockerfile:1
#
# O contexto de build deste Dockerfile e a RAIZ do monorepo, nao apps/app-web:
# o package-lock.json e o workspace do npm vivem la.

ARG NODE_VERSION=22

# ---------------------------------------------------------------------------
# deps: instala uma vez e serve tanto o dev quanto o build de producao.
FROM node:${NODE_VERSION}-slim AS deps

WORKDIR /app
ENV CI=true

# So os manifests primeiro: o layer de node_modules so invalida quando uma
# dependencia muda, nao a cada alteracao de codigo.
COPY package.json package-lock.json ./
COPY apps/app-web/package.json apps/app-web/

RUN npm ci

# ---------------------------------------------------------------------------
# development: Vite com HMR, codigo por bind mount do compose.
FROM deps AS development

COPY . .
WORKDIR /app/apps/app-web

EXPOSE 5173

# Chama o binario direto em vez de `npm run`: as flags nao sobrevivem ao
# repasse por dois niveis de npm run (raiz -> workspace).
CMD ["/app/node_modules/.bin/vite", "--host", "0.0.0.0", "--port", "5173"]

# ---------------------------------------------------------------------------
# build: gera o bundle estatico.
FROM deps AS build

COPY . .
RUN npm run web:build

# ---------------------------------------------------------------------------
# production: nginx servindo os estaticos e fazendo o papel que o proxy do
# Vite faz em dev — front e API na mesma origem.
FROM nginx:1.27-alpine AS production

COPY apps/app-web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/app-web/dist /usr/share/nginx/html

EXPOSE 80
