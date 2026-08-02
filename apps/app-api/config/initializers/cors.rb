# O app-web roda em outra origem (Vite em :5173), entao a API precisa liberar CORS.
Rails.application.config.middleware.insert_before 0, Rack::Cors do
  allow do
    origins(ENV.fetch("CORS_ORIGINS", "http://localhost:5173").split(",").map(&:strip))

    resource "*",
             headers: :any,
             methods: %i[get post put patch delete options head],
             expose: [ "Authorization" ],
             max_age: 600
  end
end
