# As duas metades do grafo duplicado. Cada factory grava uma so — quem mantem
# as duas em sincronia, na mesma transacao, sera Follows::Create.
FactoryBot.define do
  factory :following do
    association :follower, factory: :user
    association :followee, factory: :user
  end

  factory :follower do
    association :followee, factory: :user
    association :follower, factory: :user
  end
end
