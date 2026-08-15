FactoryBot.define do
  factory :tweet do
    association :author, factory: :user
    body { Faker::Lorem.sentence }
  end
end
