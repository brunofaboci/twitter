# Perfil e credenciais — a fonte da verdade sobre quem e o usuario.
#
# Chave de shard: `_id` hasheado. O hash distribui a escrita por todos os
# shards (ObjectId cru concentraria os cadastros novos num shard so, porque
# comeca com o timestamp), e toda consulta por id — que e como o usuario e
# carregado no caminho quente, ja que o JWT carrega o id e nao o nome — vai
# para um shard unico.
class User
  include ApplicationDocument
  include ActiveModel::SecurePassword

  # Acima deste numero de seguidores a conta sai do fan-out: espalhar um tweet
  # dela por milhoes de timelines custaria mais do que a leitura economiza. A
  # timeline dos seguidores passa a fundir o cache com uma consulta direta aos
  # tweets dessas contas. Ver docs/architecture.md, "Contas com muitos
  # seguidores".
  CELEBRITY_FOLLOWER_THRESHOLD = 10_000

  # Mesmo alfabeto do Twitter. Vale tambem para o `_id` de `Username`, que e a
  # mesma string — por isso a constante mora aqui e e reusada la.
  USERNAME_FORMAT = /\A[a-z0-9_]{3,15}\z/

  shard_key(_id: "hashed")

  field :username, type: String
  field :display_name, type: String
  field :avatar_url, type: String
  field :password_digest, type: String

  # Contadores denormalizados. Contar arestas a cada leitura significaria
  # varrer `followers`/`following` no caminho quente — e `followers_count` e
  # justamente o que decide se a conta entra no fan-out. Quem os mantem em dia
  # sao Follows::Create / Follows::Destroy, na mesma transacao que grava as
  # arestas.
  field :followers_count, type: Integer, default: 0
  field :following_count, type: Integer, default: 0

  has_secure_password

  # Normaliza antes de validar: o nome tambem vira o `_id` de `Username`, e a
  # unicidade la e byte a byte. Sem isso, "Bruno" e "bruno" seriam dois donos
  # do mesmo nome.
  before_validation { self.username = username.downcase if username.is_a?(String) }

  validates :username, presence: true, format: { with: USERNAME_FORMAT }
  validates :display_name, presence: true, length: { maximum: 50 }
  validates :followers_count, :following_count,
            numericality: { only_integer: true, greater_than_or_equal_to: 0 }

  # Repare no indice que *nao* existe: `username` unico. Numa colecao
  # shardeada o Mongo so garante unicidade se a chave de shard for prefixo do
  # indice, e aqui a chave e `_id`. Declarar unique aqui daria uma garantia
  # falsa. Quem garante o nome unico e a colecao `usernames` — que tambem e o
  # caminho de busca por nome, dispensando um indice de leitura neste campo.
  # Ver docs/architecture.md, "Duas consequencias do sharding".

  def celebrity?
    followers_count >= CELEBRITY_FOLLOWER_THRESHOLD
  end
end
