require "rails_helper"

RSpec.describe Tweet do
  it "e shardeada por _id hasheado" do
    expect(described_class.shard_config[:key]).to eq(_id: "hashed")
  end

  it "declara o indice que resolve o caminho das celebridades" do
    expect(described_class.index_specifications.map(&:key)).to include(author_id: 1, _id: -1)
  end

  it "aceita exatamente 280 caracteres" do
    expect(build(:tweet, body: "x" * Tweet::MAX_BODY_LENGTH)).to be_valid
  end

  it "recusa 281" do
    expect(build(:tweet, body: "x" * (Tweet::MAX_BODY_LENGTH + 1))).not_to be_valid
  end

  it "recusa corpo vazio" do
    expect(build(:tweet, body: "")).not_to be_valid
  end

  it "exige autor" do
    expect(build(:tweet, author: nil)).not_to be_valid
  end

  # O que substitui um Snowflake aqui: o ObjectId comeca com o timestamp de
  # criacao, entao ordenar por `_id` ja e ordenar por tempo — que e do que o
  # indice `{author_id: 1, _id: -1}` depende.
  it "gera ids crescentes no tempo" do
    primeiro = create(:tweet)
    segundo = create(:tweet)

    expect(segundo.id).to be > primeiro.id
    expect(primeiro.id.generation_time).to be <= segundo.id.generation_time
  end
end
