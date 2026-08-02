# Pool de conexoes Redis usado pelo cache de home timeline (fan-out-on-write).
#
# Uso:
#   TimelineRedis.with { |redis| redis.zrevrange(key, 0, 49) }
TimelineRedis = ConnectionPool.new(
  size: ENV.fetch("REDIS_POOL_SIZE", 10).to_i,
  timeout: ENV.fetch("REDIS_POOL_TIMEOUT", 3).to_i
) do
  Redis.new(url: ENV.fetch("REDIS_URL", "redis://localhost:6379/0"))
end
