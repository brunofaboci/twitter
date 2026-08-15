require "rails_helper"

RSpec.describe User do
  # A chave de shard so tem efeito quando `db:mongoid:shard_collections` roda
  # contra um cluster shardeado — num replica set ela e declaracao inerte, e um
  # erro aqui passaria despercebido ate producao. Dai o teste.
  it "e shardeada por _id hasheado" do
    expect(described_class.shard_config[:key]).to eq(_id: "hashed")
  end

  it "normaliza o username para minusculas antes de validar" do
    user = create(:user, username: "BrunoF")

    expect(user.username).to eq("brunof")
  end

  it "aceita o alfabeto do Twitter" do
    expect(build(:user, username: "bru_no_99")).to be_valid
  end

  it "recusa username fora do formato" do
    [ "ab", "a" * 16, "bru-no", "bru no", "bru.no" ].each do |invalid|
      expect(build(:user, username: invalid)).not_to be_valid, "aceitou #{invalid.inspect}"
    end
  end

  it "exige display_name" do
    expect(build(:user, display_name: nil)).not_to be_valid
  end

  it "recusa contador de seguidores negativo" do
    expect(build(:user, followers_count: -1)).not_to be_valid
  end

  it "autentica pela senha" do
    user = create(:user, password: "secret123")

    expect(user.authenticate("secret123")).to eq(user)
    expect(user.authenticate("errada")).to be(false)
  end

  it "nao guarda a senha em claro" do
    user = create(:user, password: "secret123")

    expect(user.password_digest).to be_present
    expect(user.password_digest).not_to include("secret123")
  end

  describe "#celebrity?" do
    it "e verdadeiro a partir do limiar" do
      expect(build(:user, followers_count: User::CELEBRITY_FOLLOWER_THRESHOLD)).to be_celebrity
    end

    it "e falso abaixo dele" do
      expect(build(:user, followers_count: User::CELEBRITY_FOLLOWER_THRESHOLD - 1)).not_to be_celebrity
    end
  end
end
