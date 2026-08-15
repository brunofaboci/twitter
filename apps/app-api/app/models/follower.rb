# Aresta "quem me segue" — a outra metade do grafo duplicado, com os mesmos
# dados de `Following` e a chave de shard invertida.
#
# Chave de shard: `followee_id`. Esta e a colecao do caminho mais quente da
# escrita: a cada tweet publicado o FanoutJob varre os seguidores do autor, e
# essa varredura precisa cair num shard so.
#
# A duplicacao existe porque uma colecao tem uma chave de shard so — a direcao
# que nao for a chave viraria broadcast. Aqui, ao contrario do fan-out-on-write,
# duplicar na escrita deixa de ser escolha e vira obrigacao. Ver
# docs/architecture.md, "Por que o grafo aparece duas vezes".
class Follower
  include ApplicationDocument

  store_in collection: "followers"

  shard_key :followee_id

  belongs_to :followee, class_name: "User", inverse_of: nil
  belongs_to :follower, class_name: "User", inverse_of: nil

  # Espelho do indice de `Following`, com os campos trocados de lugar: unico
  # pelo mesmo motivo (a chave de shard e prefixo) e, pelo prefixo, o indice
  # que o fan-out usa para listar os seguidores de um autor.
  index({ followee_id: 1, follower_id: 1 }, unique: true)

  validate :cannot_follow_self

  private

  def cannot_follow_self
    return if follower_id.blank? || follower_id != followee_id

    errors.add(:follower_id, "nao pode ser o proprio usuario")
  end
end
