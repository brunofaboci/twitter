import { Card } from '@/components/Card'
import { Chip } from '@/components/Chip'
import { PipelineNode, type NodeRole } from '@/components/PipelineNode'
import './HomePage.css'

const SUBJECTS = ['fan-out', 'caching', 'sharding', 'message queues', 'NoSQL']

const REQUIREMENTS = [
  'Tweets de ate 280 caracteres',
  'Seguir / deixar de seguir',
  'Home timeline com tweets de quem o usuario segue, ordenada por tempo',
  '300M de usuarios ativos por dia',
  'Carga da timeline abaixo de 200ms',
]

/** O caminho de escrita: publicar um tweet nao espera o fan-out terminar. */
const PIPELINE: Array<{
  label: string
  role: NodeRole
  note?: string
  edge?: string
}> = [
  { label: 'Client', role: 'client', edge: 'REQ' },
  { label: 'App Server', role: 'compute', edge: 'ASYNC' },
  { label: 'Message Queue', role: 'stateful', edge: 'WORK' },
  { label: 'Worker', role: 'compute', edge: 'CACHE' },
  { label: 'Cache', role: 'stateful', edge: 'DB' },
  { label: 'MongoDB', role: 'stateful', note: '4sh' },
]

/**
 * Placeholder da home timeline. Renderiza os requisitos e o caminho de escrita
 * enquanto os endpoints nao existem — e serve de vitrine dos tokens.
 */
export function HomePage() {
  return (
    <main className="home">
      <header className="home__header">
        <h1>Design Twitter/X Feed</h1>
        <Chip variant="danger">Hard</Chip>
      </header>

      <div className="home__subjects">
        {SUBJECTS.map((subject) => (
          <Chip key={subject}>{subject}</Chip>
        ))}
      </div>

      <Card title="Requisitos">
        <ul className="home__requirements">
          {REQUIREMENTS.map((requirement) => (
            <li key={requirement}>{requirement}</li>
          ))}
        </ul>
      </Card>

      <Card title="Caminho de escrita">
        <div className="home__pipeline">
          {PIPELINE.map(({ label, role, note, edge }) => (
            <div className="home__pipeline-step" key={label}>
              <PipelineNode label={label} role={role} note={note} />
              {edge && <Chip variant="edge">{edge}</Chip>}
            </div>
          ))}
        </div>
      </Card>
    </main>
  )
}
