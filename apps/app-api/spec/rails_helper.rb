require "spec_helper"
ENV["RAILS_ENV"] ||= "test"
require_relative "../config/environment"
abort("The Rails environment is running in production mode!") if Rails.env.production?
require "rspec/rails"

# Nao ha `maintain_test_schema!` nem `fixture_paths`/`use_transactional_fixtures`
# aqui: os tres viriam do ActiveRecord. O Mongo nao tem schema a versionar, e a
# limpeza entre exemplos vira responsabilidade explicita, abaixo.
RSpec.configure do |config|
  # Os indices declarados nos modelos precisam existir antes do primeiro
  # exemplo: e o que faz um `create` violando indice unico realmente falhar.
  config.before(:suite) do
    Mongoid::Tasks::Database.create_indexes
  end

  # Substitui as fixtures transacionais. `truncate!` apaga os documentos e
  # preserva as colecoes e seus indices — `purge!` derrubaria os indices junto e
  # o `before(:suite)` acima nao se repete.
  config.before(:each) do
    Mongoid.truncate!
  end

  # Permite `create(:user)` em vez de `FactoryBot.create(:user)`.
  config.include FactoryBot::Syntax::Methods

  # Deriva o tipo do spec pelo diretorio: spec/requests -> type: :request etc.
  config.infer_spec_type_from_file_location!

  config.filter_rails_from_backtrace!
end
