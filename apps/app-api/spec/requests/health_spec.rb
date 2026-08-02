require "rails_helper"

# Cobre o boot: se um initializer (Mongoid, Redis, Sidekiq) estiver quebrado,
# este spec falha antes de qualquer spec de dominio.
RSpec.describe "Health", type: :request do
  it "responde 200 em /up" do
    get "/up"

    expect(response).to have_http_status(:ok)
  end
end
