require "rails_helper"

RSpec.describe Username do
  it "e shardeada pelo _id" do
    expect(described_class.shard_config[:key]).to eq(_id: 1)
  end

  it "guarda o proprio nome como _id" do
    user = create(:user, username: "brunof")
    reserva = create(:username, user: user)

    expect(reserva._id).to eq("brunof")
    expect(reserva._id).to be_a(String)
    expect(reserva.username).to eq(reserva._id)
  end

  # O ponto inteiro da colecao: e a unica unicidade que o Mongo garante numa
  # colecao shardeada sem exigir que a chave de shard seja prefixo do indice.
  # Ver docs/architecture.md, "Duas consequencias do sharding".
  it "recusa um nome ja reservado" do
    create(:username, user: create(:user, username: "brunof"))
    outro = create(:user, username: "outro")

    expect {
      described_class.create!(username: "brunof", user: outro)
    }.to raise_error(Mongo::Error::OperationFailure, /E11000|duplicate key/)
  end

  # Sem passar pela factory: la o nome e derivado do usuario, e um usuario nil
  # deixaria os dois campos vazios de uma vez.
  it "exige o usuario dono da reserva" do
    expect(described_class.new(username: "brunof")).not_to be_valid
  end

  it "aplica o mesmo formato de nome de User" do
    expect(build(:username, username: "bru-no")).not_to be_valid
  end
end
