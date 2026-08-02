require_relative "boot"

require "rails"
# Pick the frameworks you want:
# Sem `active_record/railtie`: a persistencia e o Mongoid, carregado como
# railtie propria pelo Bundler.require abaixo. Active Storage, Action Text e
# Action Mailbox ficam de fora junto, porque os tres sao construidos sobre
# ActiveRecord.
require "active_model/railtie"
require "active_job/railtie"
require "action_controller/railtie"
require "action_mailer/railtie"
require "action_view/railtie"
require "action_cable/engine"
# require "rails/test_unit/railtie"

# Require the gems listed in Gemfile, including any gems
# you've limited to :test, :development, or :production.
Bundler.require(*Rails.groups)

module AppApi
  class Application < Rails::Application
    # Initialize configuration defaults for originally generated Rails version.
    config.load_defaults 8.1

    # Please, add to the `ignore` list any other `lib` subdirectories that do
    # not contain `.rb` files, or that should not be reloaded or eager loaded.
    # Common ones are `templates`, `generators`, or `middleware`, for example.
    config.autoload_lib(ignore: %w[assets tasks])

    # Timestamps sempre em UTC: a home timeline e ordenada por tempo e o
    # cliente cuida da conversao para o fuso local.
    config.time_zone = "UTC"

    # O fan-out-on-write roda via Sidekiq.
    config.active_job.queue_adapter = :sidekiq

    # Only loads a smaller set of middleware suitable for API only apps.
    # Middleware like session, flash, cookies can be added back manually.
    # Skip views, helpers and assets when generating a new resource.
    config.api_only = true
  end
end
