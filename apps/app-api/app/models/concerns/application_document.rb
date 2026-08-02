# Base dos documentos da aplicacao — o lugar que um `ApplicationRecord`
# ocuparia numa aplicacao ActiveRecord.
#
# A diferenca nao e so de nome: `ApplicationRecord` seria uma superclasse
# abstrata, e aqui e um *modulo*. O Mongoid nao entrega persistencia por
# heranca, e sim incluindo `Mongoid::Document` na classe — entao o ponto de
# extensao comum do projeto tambem e um modulo, incluido em cada modelo.
#
#   class Tweet
#     include ApplicationDocument
#   end
module ApplicationDocument
  extend ActiveSupport::Concern

  included do
    include Mongoid::Document
    # created_at/updated_at, o que colunas com esses nomes dariam de graca.
    include Mongoid::Timestamps
  end
end
