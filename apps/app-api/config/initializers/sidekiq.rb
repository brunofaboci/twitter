# O Sidekiq processa o fan-out-on-write: ao postar um tweet, a escrita nas
# timelines dos seguidores acontece fora do ciclo request/response.
SIDEKIQ_REDIS_URL = ENV.fetch("SIDEKIQ_REDIS_URL", ENV.fetch("REDIS_URL", "redis://localhost:6379/1"))

Sidekiq.configure_server do |config|
  config.redis = { url: SIDEKIQ_REDIS_URL }
end

Sidekiq.configure_client do |config|
  config.redis = { url: SIDEKIQ_REDIS_URL }
end
