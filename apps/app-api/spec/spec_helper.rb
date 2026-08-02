# Carregado por todo spec (o .rspec tem `--require spec_helper`), entao mantenha
# leve: dependencia pesada aqui e custo em toda execucao da suite.
RSpec.configure do |config|
  config.expect_with :rspec do |expectations|
    expectations.include_chain_clauses_in_custom_matcher_descriptions = true
  end

  config.mock_with :rspec do |mocks|
    # Impede stub de metodo que nao existe no objeto real.
    mocks.verify_partial_doubles = true
  end

  config.shared_context_metadata_behavior = :apply_to_host_groups

  # Ordem aleatoria para expor dependencia entre exemplos; o seed e reproduzivel
  # com `--seed`.
  config.order = :random
  Kernel.srand config.seed
end
