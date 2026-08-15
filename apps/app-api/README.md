# app-api

Rails 8 API-only. Persistencia em MongoDB via Mongoid, cache e filas em Redis
(Sidekiq).

Roda em container — ver o [README da raiz](../../README.md). Comandos uteis, ja
dentro do container (`make sh`):

```bash
bin/rails console
bin/rspec
bin/rubocop
bin/rails db:mongoid:create_indexes   # o equivalente a "migrar": so indices
```

## Onde as coisas ficam

| Caminho | Papel |
| --- | --- |
| [app/models/concerns/application_document.rb](app/models/concerns/application_document.rb) | base dos documentos, no lugar de um `ApplicationRecord` |
| [app/models/](app/models/) | os cinco documentos, cada um com a sua `shard_key` |
| [app/controllers/api/v1/base_controller.rb](app/controllers/api/v1/base_controller.rb) | erros do Mongoid traduzidos em HTTP |
| [app/services/](app/services/) | regras de dominio (auth, follows, timeline) |
| [config/mongoid.yml](config/mongoid.yml) | conexao; ocupa o lugar do `database.yml` |
| [config/initializers/redis.rb](config/initializers/redis.rb) | pool `TimelineRedis` |
| [config/sidekiq.yml](config/sidekiq.yml) | filas `fanout` e `default` |

## Vindo do relacional

- Nao ha `db/migrate` nem `schema.rb`. A estrutura vive nos modelos; o unico
  passo explicito e criar os indices, feito pelo `bin/docker-entrypoint` no boot
  do processo web.
- `ApplicationRecord` seria uma superclasse; `ApplicationDocument` e um modulo,
  porque o Mongoid entrega persistencia por `include`, nao por heranca.
- Transacao exige replica set — por isso o Mongo do compose sobe com `--replSet`
  ate em desenvolvimento.
