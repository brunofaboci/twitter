require "sidekiq/web"

Rails.application.routes.draw do
  # Health check para load balancer / uptime monitor.
  get "up" => "rails/health#show", as: :rails_health_check

  namespace :api do
    namespace :v1 do
      # As rotas do dominio entram aqui:
      #   post   "/signup"              -> registro
      #   post   "/login"               -> emissao de token
      #   post   "/tweets"              -> publica tweet (enfileira o fan-out)
      #   get    "/timeline/home"       -> home timeline (lida do cache Redis)
      #   post   "/users/:id/follow"    -> seguir
      #   delete "/users/:id/follow"    -> deixar de seguir
    end
  end

  mount Sidekiq::Web => "/sidekiq" if Rails.env.development?
end
