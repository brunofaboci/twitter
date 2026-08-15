# O tweet. Fonte da verdade do conteudo; o que vive no Redis (o sorted set da
# timeline e o cache por id) e sempre reconstruivel a partir daqui.
#
# Chave de shard: `_id` hasheado, pelo volume de escrita — e a colecao que mais
# cresce. O custo e que buscar os tweets de um autor vira broadcast, aceito de
# proposito: isso so acontece no caminho das celebridades, que sao poucas
# contas, cada shard resolve pelo indice abaixo e o resultado e cacheado e
# compartilhado entre todos os seguidores. Shardear por `author_id` trocaria
# esse custo por um shard quente justamente nas contas que mais escrevem, que e
# pior. Ver docs/architecture.md.
class Tweet
  include ApplicationDocument

  MAX_BODY_LENGTH = 280

  shard_key(_id: "hashed")

  # O `_id` ObjectId ja e ordenavel no tempo: os quatro primeiros bytes sao o
  # timestamp de criacao. E o que a arquitetura pede de um id "tipo Snowflake"
  # — ordenacao cronologica sem consultar `created_at` — sem precisar alocar
  # ids de worker. Um Snowflake de verdade so seria necessario para desempate
  # abaixo de um segundo.
  belongs_to :author, class_name: "User", inverse_of: nil

  field :body, type: String

  # O indice que resolve o broadcast das celebridades dentro de cada shard.
  # `_id: -1` e ordem cronologica reversa, pelo motivo do comentario acima.
  index({ author_id: 1, _id: -1 })

  validates :body, presence: true, length: { maximum: MAX_BODY_LENGTH }
end
