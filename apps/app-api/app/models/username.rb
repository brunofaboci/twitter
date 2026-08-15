# Reserva de nome unico.
#
# O `_id` e o proprio username, entao registrar um nome e um insert que ou
# passa ou colide com E11000. E o unico jeito de ter unicidade real aqui: em
# colecao shardeada o Mongo so garante um indice unico se a chave de shard for
# prefixo dele, e o indice de `_id` cumpre isso por construcao. Ver
# docs/architecture.md, "Unicidade".
#
# A colecao acumula um segundo papel, de graca: e o indice de busca por nome.
# Login por username faz um `find` aqui (roteado pelo `_id`) e outro em `users`
# pelo id devolvido — dois acessos a um shard so, contra um broadcast se
# `users` fosse consultada por `username`.
class Username
  include ApplicationDocument

  store_in collection: "usernames"

  shard_key :_id

  # Substitui o `_id` ObjectId padrao pela propria string do nome. `as:` da o
  # nome legivel: `_id` conta o mecanismo, `username` conta a intencao.
  field :_id, type: String, overwrite: true, default: nil, as: :username

  belongs_to :user, class_name: "User", inverse_of: nil

  validates :username, presence: true, format: { with: User::USERNAME_FORMAT }
end
