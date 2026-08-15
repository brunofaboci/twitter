# Arquitetura

Notas de design do feed. Documento vivo: descreve o alvo, e o codigo hoje e so
o esqueleto que sustenta esse alvo.

## Requisitos

- Tweets de ate 280 caracteres
- Seguir / deixar de seguir
- Home timeline com tweets de quem o usuario segue, ordenada por tempo
- 300M de usuarios ativos por dia
- Carga da timeline abaixo de 200ms

## O gargalo

Montar a timeline na hora da leitura significa, a cada request, buscar os tweets
de todos os seguidos e ordenar por tempo — `{author_id: {$in: [...centenas de
ids...]}}` com sort decrescente. Com 300M de usuarios ativos, esse
fan-out-on-read domina o banco: a leitura e muito mais frequente que a escrita,
e cada leitura toca centenas de particoes.

A saida e inverter o custo. A timeline de cada usuario e materializada no
momento da **escrita** e guardada pronta em Redis; a leitura vira um
`ZREVRANGE` numa unica chave.

## Fan-out on write

1. `POST /api/v1/tweets` persiste o tweet no MongoDB e responde.
2. Um job na fila `fanout` (Sidekiq) le os seguidores do autor.
3. Para cada seguidor, insere o id do tweet no sorted set
   `timeline:<user_id>`, com `created_at` como score.
4. O set e truncado (`ZREMRANGEBYRANK`) para as N entradas mais recentes — a
   home timeline nao precisa de historico infinito.

Consequencias aceitas:

- **Consistencia eventual.** Um tweet aparece na timeline dos seguidores alguns
  instantes depois de publicado. Para um feed, isso e aceitavel.
- **Custo proporcional ao numero de seguidores.** E o motivo do proximo item.

## Contas com muitos seguidores

Fan-out para uma conta com milhoes de seguidores gera milhoes de escritas por
tweet. O modelo hibrido resolve: acima de um limiar de seguidores, a conta e
marcada como *celebridade* e seus tweets **nao** entram no fan-out. Na leitura,
a timeline vira a fusao de duas fontes:

- o sorted set cacheado (contas comuns), e
- uma consulta direta aos tweets recentes das celebridades que o usuario segue —
  poucas contas, resultado facilmente cacheavel e compartilhado entre todos os
  seguidores.

## Leitura

`GET /api/v1/timeline/home` le o sorted set, hidrata os tweets (cache de tweet
por id, com fallback no MongoDB) e devolve uma pagina.

Paginacao por **cursor**, nao por offset: o feed cresce pelo topo enquanto o
usuario rola, e offset faria itens repetirem ou sumirem.

Se a chave do usuario nao existir (cache frio, usuario inativo ha muito tempo),
o caminho de recuperacao e reconstruir a timeline a partir do MongoDB e
reescrever o cache.

## Dados

MongoDB e a fonte da verdade. Vindo do relacional, quase tudo tem equivalente
direto: tabela vira **colecao**, linha vira **documento**, coluna vira campo,
indice continua indice.

O que nao tem equivalente e a **chave de shard**. E o campo que decide em qual
shard cada documento mora, escolhido na criacao da colecao e imutavel depois.
Toda consulta que inclui a chave e roteada para um shard so; toda consulta que
nao inclui vira broadcast para todos. Praticamente todas as decisoes de
modelagem abaixo saem dessa unica regra.

| Colecao | Papel | Chave de shard |
| --- | --- | --- |
| `users` | perfil e credenciais | `_id` hasheado |
| `usernames` | reserva de nome unico (`_id` = o proprio username) | `_id` |
| `tweets` | corpo, autor, timestamp | `_id` hasheado (id ordenavel no tempo, tipo Snowflake) |
| `following` | arestas "quem eu sigo" | `follower_id` |
| `followers` | arestas "quem me segue" | `followee_id` |

### Por que o grafo aparece duas vezes

`follows` e a parte do modelo que mais muda em relacao ao desenho relacional.
As duas direcoes sao caminhos quentes:

- o fan-out varre **os seguidores de um autor** a cada tweet publicado
- a timeline precisa saber **quem o usuario segue** (celebridades, cache frio)

Num banco relacional isso e uma tabela com dois indices compostos. Aqui nao da:
a colecao tem uma chave de shard so, entao a direcao que nao for a chave vira
broadcast — no caminho mais quente do sistema. Por isso a aresta e gravada duas
vezes, em colecoes com chaves de shard opostas.

Isso e escrita dupla a cada follow/unfollow, e as duas colecoes vivem em shards
diferentes, entao manter as duas em sincronia exige transacao distribuida. E
caro, mas aceitavel: seguir alguem e evento raro comparado a ler a timeline, que
e o que precisa caber em 200ms.

Vale reparar que esse padrao — duplicar na escrita para a leitura sair barata —
e o mesmo do fan-out-on-write. A diferenca e que aqui ele deixa de ser escolha e
vira obrigacao.

### Duas consequencias do sharding que nao sao obvias

**Unicidade.** Um indice unico em colecao shardeada so e garantido se a chave de
shard for prefixo dele. Como `users` e shardeada por `_id` hasheado, nao da para
declarar `username` unico e confiar. Dai a colecao `usernames`: o proprio nome e
o `_id`, entao reservar um username vira um insert que ou passa ou colide, e a
unicidade e garantida pelo unico indice que o Mongo sempre respeita.

**Tweets de uma conta especifica.** A chave hasheada distribui bem a escrita,
mas faz `tweets` de um autor virar broadcast. Isso atinge so o caminho das
celebridades, que ja e mitigado por desenho: sao poucas contas, cada shard
resolve pelo indice `{author_id: 1, _id: -1}`, e o resultado e cacheado e
compartilhado entre todos os seguidores. A alternativa — shardear por
`author_id` — trocaria esse custo por um shard quente justamente nas contas com
mais tweets, que e pior.

## Por que MongoDB

O motivo **nao** e "sao tweets". Um tweet e um registro uniforme e de schema
estavel — se a flexibilidade de documento fosse o criterio, o relacional
serviria igual ou melhor.

O motivo e **sharding horizontal de primeira classe**. O alvo de 300M de
usuarios ativos coloca o particionamento no centro do desenho, e no Mongo ele e
uma propriedade do banco, nao um projeto a parte. Com Postgres seria Citus ou
sharding na mao, na camada da aplicacao.

Custos aceitos conscientemente:

- **O grafo duplicado**, com escrita dupla e transacao distribuida no follow.
- **Replica set obrigatorio**, ate em desenvolvimento: transacao multi-documento
  nao existe em `mongod` standalone.
- **Unicidade por colecao auxiliar**, pelo motivo da secao anterior.
- **Nao melhora os 200ms.** Quem sustenta o alvo de leitura e o `ZREVRANGE` no
  Redis, e isso independe da fonte da verdade. A escolha do banco decide como o
  sistema **escreve** e cresce, nao como ele le rapido.

## Papel de cada peca

- **MongoDB** — fonte da verdade. Nada que esta no Redis e insubstituivel.
- **Redis** — timelines materializadas (`timeline:<user_id>`) e cache de tweets.
  E o que sustenta o alvo de 200ms.
- **Sidekiq** — fila `fanout` (prioridade 5) e `default` (1). O fan-out sai do
  ciclo request/response para que publicar um tweet nao espere a escrita em
  todas as timelines dos seguidores.

## Estado do codigo

Ja existe:

- Rails 8 API-only com Mongoid no lugar do ActiveRecord — sem migrations e sem
  schema, a estrutura vive nos modelos e nos indices. Active Storage, Action
  Text e Action Mailbox ficaram de fora porque os tres sao construidos sobre
  ActiveRecord
- pool de Redis (`TimelineRedis`) e Sidekiq configurados, com a fila `fanout`
- namespace `/api/v1` com controller base (erros do Mongoid traduzidos em HTTP)
  e `ApplicationDocument`, o ponto de extensao dos modelos
- os cinco modelos da tabela acima, com validacoes, indices e `shard_key`. As
  chaves ficam inertes ate existir um cluster shardeado de verdade — num
  replica set `db:mongoid:shard_collections` nao tem o que fazer — entao quem
  as protege de um erro silencioso sao os specs em `spec/models`
- front React com roteamento, cliente HTTP, React Query e os tokens do design
  system
- os quatro servicos (api, worker, web e a infra) em container, com alvo de dev
  e de producao. O Mongo sobe como replica set de no unico ate em
  desenvolvimento, porque transacao multi-documento nao existe em `mongod`
  standalone

Falta:

- o grafo com escrita dupla em transacao (`Follows::Create` / `Follows::Destroy`),
  que e tambem quem mantem `followers_count` / `following_count` em dia
- autenticacao (JWT)
- endpoints de tweet, follow e timeline
- `FanoutJob` e o servico de leitura da timeline
- tratamento de celebridades e reconstrucao de cache frio
- cluster shardeado de verdade (config server, shards e `mongos`) para exercitar
  as chaves de shard da tabela acima
- seeds com volume, para que o alvo de 200ms seja medido e nao presumido
