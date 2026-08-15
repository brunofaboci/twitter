# Aresta "quem eu sigo" — metade do grafo duplicado.
#
# Chave de shard: `follower_id`. A unica pergunta que esta colecao responde e
# "quem o usuario X segue": quais celebridades incluir na montagem da timeline
# e, no cache frio, de quem reconstruir o feed. Com a chave dentro da propria
# pergunta, a consulta e roteada para um shard so.
#
# A direcao oposta vive em `Follower`, com a chave oposta. As duas sao gravadas
# na mesma transacao (Follows::Create / Follows::Destroy) — distribuida, porque
# as colecoes moram em shards diferentes. E caro, e aceitavel: seguir alguem e
# raro perto de ler a timeline. Ver docs/architecture.md, "Por que o grafo
# aparece duas vezes".
class Following
  include ApplicationDocument

  # Sem isto o Mongoid pluralizaria a classe em "followings".
  store_in collection: "following"

  shard_key :follower_id

  belongs_to :follower, class_name: "User", inverse_of: nil
  belongs_to :followee, class_name: "User", inverse_of: nil

  # Unico e, aqui, confiavel — ao contrario de `users.username`: a chave de
  # shard e prefixo do indice, que e exatamente a condicao que o Mongo exige.
  # Ele tambem e o indice de leitura: a consulta por `follower_id` sozinho usa
  # o prefixo.
  index({ follower_id: 1, followee_id: 1 }, unique: true)

  validate :cannot_follow_self

  private

  def cannot_follow_self
    return if follower_id.blank? || follower_id != followee_id

    errors.add(:followee_id, "nao pode ser o proprio usuario")
  end
end
