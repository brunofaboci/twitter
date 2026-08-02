class ApplicationJob < ActiveJob::Base
  # Sem equivalente ao `retry_on ActiveRecord::Deadlocked` de um projeto
  # relacional: o Mongo nao usa lock de linha, e o que pode falhar por
  # concorrencia — conflito de escrita dentro de transacao — o driver ja tenta
  # de novo sozinho.

  # Se o documento sumiu entre o enfileiramento e a execucao, o job perdeu o sentido.
  discard_on ActiveJob::DeserializationError
end
