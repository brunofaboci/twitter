# syntax=docker/dockerfile:1

# Mesma versao fixada em .tool-versions e no Gemfile.
ARG RUBY_VERSION=3.3.5

# ---------------------------------------------------------------------------
# base: so o que a aplicacao precisa em runtime.
FROM ruby:${RUBY_VERSION}-slim AS base

WORKDIR /rails

# O driver do Mongo e Ruby puro: nao ha biblioteca de cliente a instalar aqui,
# ao contrario do que um libpq/libmysqlclient exigiria. curl serve ao
# healthcheck do compose.
RUN apt-get update -qq && \
    apt-get install --no-install-recommends -y curl && \
    rm -rf /var/lib/apt/lists/*

ENV BUNDLE_PATH=/usr/local/bundle \
    BUNDLE_APP_CONFIG=/usr/local/bundle \
    RUBY_YJIT_ENABLE=1

# ---------------------------------------------------------------------------
# build: toolchain para as gems nativas (bcrypt, bootsnap).
FROM base AS build

RUN apt-get update -qq && \
    apt-get install --no-install-recommends -y build-essential git && \
    rm -rf /var/lib/apt/lists/*

COPY Gemfile Gemfile.lock ./

# ---------------------------------------------------------------------------
# development: gems completas (rspec, debug, rubocop) e o codigo por bind mount
# do compose. Mantem o build-essential porque adicionar uma gem em dev nao deve
# exigir rebuild da imagem base.
FROM build AS development

# RAILS_ENV fica DESLIGADO de proposito. O Rails ja assume development quando a
# variavel nao existe, e o spec/rails_helper.rb faz `ENV["RAILS_ENV"] ||= "test"`
# — fixar development aqui tornaria esse ||= inerte e a suite rodaria contra o
# banco de desenvolvimento.

RUN bundle install && \
    rm -rf "${BUNDLE_PATH}"/ruby/*/cache

COPY . .

ENTRYPOINT ["bin/docker-entrypoint"]
EXPOSE 3000
CMD ["bin/rails", "server", "-b", "0.0.0.0", "-p", "3000"]

# ---------------------------------------------------------------------------
# build-production: instala so as gems de runtime e pre-compila o bootsnap.
FROM build AS build-production

ENV RAILS_ENV=production

RUN bundle config set --local without "development test" && \
    bundle install && \
    rm -rf "${BUNDLE_PATH}"/ruby/*/cache "${BUNDLE_PATH}"/ruby/*/bundler/gems/*/.git

COPY . .

# Cache de boot pronto na imagem: o container sobe sem pagar o parse do codigo.
RUN bundle exec bootsnap precompile --gemfile app/ lib/

# ---------------------------------------------------------------------------
# production: imagem final sem toolchain de compilacao.
FROM base AS production

ENV RAILS_ENV=production \
    BUNDLE_WITHOUT="development test"

COPY --from=build-production "${BUNDLE_PATH}" "${BUNDLE_PATH}"
COPY --from=build-production /rails /rails

# Processo nao roda como root; so os diretorios que o Rails escreve mudam de dono.
RUN groupadd --system --gid 1000 rails && \
    useradd rails --uid 1000 --gid 1000 --create-home --shell /bin/bash && \
    chown -R rails:rails log tmp

USER 1000:1000

ENTRYPOINT ["bin/docker-entrypoint"]
EXPOSE 3000
CMD ["bin/rails", "server", "-b", "0.0.0.0", "-p", "3000"]
