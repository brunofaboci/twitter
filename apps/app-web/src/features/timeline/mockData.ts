import type { Tweet, User } from '@/types'

/**
 * Dados de mentira enquanto a API nao tem endpoints. Ficam isolados aqui e so
 * `api.ts` os importa — nenhum componente conhece este arquivo, entao apagar o
 * mock nao encosta na tela.
 */

export const CURRENT_USER: User = {
  id: 'u-000',
  username: 'brunof',
  displayName: 'Bruno Faboci',
  avatarUrl: null,
}

const AUTHORS: Record<string, User> = {
  ana: {
    id: 'u-001',
    username: 'ana_dev',
    displayName: 'Ana Ribeiro',
    avatarUrl: null,
  },
  caio: {
    id: 'u-002',
    username: 'caiosre',
    displayName: 'Caio Menezes',
    avatarUrl: null,
  },
  duda: {
    id: 'u-003',
    username: 'duda_infra',
    displayName: 'Duda Lopes',
    avatarUrl: null,
  },
  rafa: {
    id: 'u-004',
    username: 'rafadb',
    displayName: 'Rafael Antunes',
    avatarUrl: null,
  },
}

const MINUTE = 60_000

interface Seed {
  author: User
  body: string
  /** Minutos atras. A lista precisa ficar em ordem decrescente de tempo. */
  age: number
  metrics: [reply: number, retweet: number, like: number]
}

const SEEDS: Seed[] = [
  {
    author: AUTHORS.ana!,
    body: 'Levei um tempo para aceitar: a timeline nao e montada na leitura. Ela e escrita pronta, uma vez por seguidor, e a leitura vira um ZREVRANGE numa chave so.',
    age: 3,
    metrics: [12, 34, 210],
  },
  {
    author: AUTHORS.caio!,
    body: 'Fan-out on write troca leitura cara por escrita cara. So compensa porque a razao leitura/escrita de um feed e absurda.',
    age: 14,
    metrics: [5, 18, 96],
  },
  {
    author: AUTHORS.rafa!,
    body: 'Detalhe que quase ninguem conta sobre Mongo shardeado: indice unico so vale se a chave de shard for prefixo dele. Ou voce modela em volta disso, ou tem uma garantia que nao existe.',
    age: 47,
    metrics: [21, 63, 344],
  },
  {
    author: AUTHORS.duda!,
    body: 'Guardei o grafo de follows duas vezes, com chaves de shard opostas. Parece desperdicio ate voce ver que a alternativa e broadcast no caminho mais quente do sistema.',
    age: 96,
    metrics: [8, 27, 155],
  },
  {
    author: AUTHORS.ana!,
    body: 'Consistencia eventual num feed e negociavel. O tweet aparecer 2s depois nao quebra nada — o que quebra e a timeline levar 2s para carregar.',
    age: 140,
    metrics: [3, 11, 88],
  },
  {
    author: AUTHORS.caio!,
    body: 'Conta com 40 milhoes de seguidores nao entra no fan-out. Sai do modelo e vira consulta direta na leitura, cacheada e compartilhada entre todo mundo que a segue.',
    age: 220,
    metrics: [17, 45, 267],
  },
  {
    author: AUTHORS.rafa!,
    body: 'Paginacao por cursor, nunca por offset. O feed cresce pelo topo enquanto voce rola; com offset os itens repetem ou somem.',
    age: 310,
    metrics: [9, 52, 301],
  },
  {
    author: AUTHORS.duda!,
    body: 'Transacao multi-documento no Mongo exige replica set. Vale saber antes de descobrir no primeiro follow que falha em desenvolvimento.',
    age: 480,
    metrics: [6, 14, 73],
  },
  {
    author: AUTHORS.ana!,
    body: 'Cache frio e o caso que todo mundo esquece. Se a chave do usuario expirou, alguem precisa reconstruir a timeline do banco antes de responder.',
    age: 700,
    metrics: [4, 19, 121],
  },
  {
    author: AUTHORS.caio!,
    body: 'O worker de fan-out nao pode estar no ciclo request/response. Publicar um tweet responde na hora; espalhar para os seguidores acontece depois.',
    age: 900,
    metrics: [7, 23, 140],
  },
  {
    author: AUTHORS.rafa!,
    body: 'Escolher o banco pelo formato do dado e o erro classico. Tweet e registro uniforme — o que decide aqui e como o sistema particiona, nao se o schema e flexivel.',
    age: 1320,
    metrics: [31, 88, 452],
  },
  {
    author: AUTHORS.duda!,
    body: 'ObjectId ja comeca com o timestamp de criacao. Ordenar por _id e ordenar por tempo, e isso poupa um indice inteiro.',
    age: 1800,
    metrics: [11, 37, 198],
  },
  {
    author: AUTHORS.ana!,
    body: 'Truncar o sorted set da timeline nao e otimizacao, e requisito. Home timeline nao precisa de historico infinito — pra isso existe o perfil.',
    age: 2600,
    metrics: [2, 16, 104],
  },
  {
    author: AUTHORS.caio!,
    body: 'Mongo e a fonte da verdade; Redis e descartavel. Se essa frase deixar de ser verdade, voce nao tem cache, tem um segundo banco sem backup.',
    age: 4000,
    metrics: [24, 96, 511],
  },
  {
    author: AUTHORS.rafa!,
    body: 'Meta de 200ms na timeline nao se presume, se mede. Sem seed com volume de verdade, todo benchmark local mente.',
    age: 5800,
    metrics: [13, 41, 233],
  },
]

export const MOCK_TWEETS: Tweet[] = SEEDS.map((seed, index) => ({
  id: `tw-${String(index + 1).padStart(3, '0')}`,
  authorId: seed.author.id,
  author: seed.author,
  body: seed.body,
  createdAt: new Date(Date.now() - seed.age * MINUTE).toISOString(),
  replyCount: seed.metrics[0],
  retweetCount: seed.metrics[1],
  likeCount: seed.metrics[2],
  liked: false,
}))
