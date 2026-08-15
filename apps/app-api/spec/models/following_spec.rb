require "rails_helper"

RSpec.describe Following do
  it "mora na colecao 'following', nao na pluralizacao padrao" do
    expect(described_class.collection_name.to_s).to eq("following")
  end

  # A metade do grafo que responde "quem o usuario X segue" — celebridades e
  # reconstrucao de cache frio.
  it "e shardeada por follower_id" do
    expect(described_class.shard_config[:key]).to eq(follower_id: 1)
  end

  it "declara o indice unico com a chave de shard como prefixo" do
    spec = described_class.index_specifications.find { |s| s.key == { follower_id: 1, followee_id: 1 } }

    expect(spec).to be_present
    expect(spec.options[:unique]).to be(true)
  end

  it "recusa a mesma aresta duas vezes" do
    aresta = create(:following)

    expect {
      described_class.create!(follower_id: aresta.follower_id, followee_id: aresta.followee_id)
    }.to raise_error(Mongo::Error::OperationFailure, /E11000|duplicate key/)
  end

  it "permite que o mesmo usuario siga varias contas" do
    seguidor = create(:user)
    create(:following, follower: seguidor)

    expect(build(:following, follower: seguidor)).to be_valid
  end

  it "recusa seguir a si mesmo" do
    user = create(:user)

    expect(build(:following, follower: user, followee: user)).not_to be_valid
  end

  it "exige as duas pontas" do
    expect(build(:following, follower: nil)).not_to be_valid
    expect(build(:following, followee: nil)).not_to be_valid
  end
end
