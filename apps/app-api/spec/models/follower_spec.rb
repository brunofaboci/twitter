require "rails_helper"

RSpec.describe Follower do
  it "mora na colecao 'followers'" do
    expect(described_class.collection_name.to_s).to eq("followers")
  end

  # O espelho de Following, com a chave invertida: e por aqui que o FanoutJob
  # varre os seguidores de um autor a cada tweet publicado.
  it "e shardeada por followee_id" do
    expect(described_class.shard_config[:key]).to eq(followee_id: 1)
  end

  it "declara o indice unico com a chave de shard como prefixo" do
    spec = described_class.index_specifications.find { |s| s.key == { followee_id: 1, follower_id: 1 } }

    expect(spec).to be_present
    expect(spec.options[:unique]).to be(true)
  end

  it "recusa a mesma aresta duas vezes" do
    aresta = create(:follower)

    expect {
      described_class.create!(followee_id: aresta.followee_id, follower_id: aresta.follower_id)
    }.to raise_error(Mongo::Error::OperationFailure, /E11000|duplicate key/)
  end

  it "lista os seguidores de um autor pelo prefixo do indice" do
    autor = create(:user)
    create_list(:follower, 3, followee: autor)
    create(:follower)

    expect(described_class.where(followee_id: autor.id).count).to eq(3)
  end

  it "recusa seguir a si mesmo" do
    user = create(:user)

    expect(build(:follower, follower: user, followee: user)).not_to be_valid
  end

  it "exige as duas pontas" do
    expect(build(:follower, follower: nil)).not_to be_valid
    expect(build(:follower, followee: nil)).not_to be_valid
  end
end
