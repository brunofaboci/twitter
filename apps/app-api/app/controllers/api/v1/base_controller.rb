module Api
  module V1
    # Controller base da API publica: autenticacao e tratamento de erro
    # ficam aqui para que os controllers de dominio so cuidem do caso feliz.
    class BaseController < ApplicationController
      rescue_from Mongoid::Errors::DocumentNotFound, with: :not_found
      rescue_from Mongoid::Errors::Validations, with: :unprocessable_entity

      private

      def render_error(message, status:, details: nil)
        payload = { error: { message: message } }
        payload[:error][:details] = details if details.present?
        render json: payload, status: status
      end

      def not_found(_exception)
        render_error("Recurso nao encontrado", status: :not_found)
      end

      def unprocessable_entity(exception)
        render_error(
          "Dados invalidos",
          status: :unprocessable_entity,
          # `document` no Mongoid e o equivalente ao `record` do ActiveRecord.
          details: exception.document&.errors&.full_messages
        )
      end
    end
  end
end
