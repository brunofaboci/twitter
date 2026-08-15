FactoryBot.define do
  factory :user do
    # O formato exigido e /\A[a-z0-9_]{3,15}\z/ — a sequencia cabe nele.
    sequence(:username) { |n| "user#{n}" }
    display_name { Faker::Name.name.first(50) }
    password { "password123" }

    trait :celebrity do
      followers_count { User::CELEBRITY_FOLLOWER_THRESHOLD }
    end
  end

  # A reserva do nome. Nao e criada junto com :user de proposito — quem grava
  # as duas coisas na ordem certa e o servico de cadastro, nao o modelo.
  factory :username do
    user
    username { user.username }
  end
end
