import { Card } from '@/components/Card'
import { Chip } from '@/components/Chip'
import { PipelineNode, type NodeRole } from '@/components/PipelineNode'
import './ArchitecturePanel.css'

const SUBJECTS = ['fan-out', 'caching', 'sharding', 'message queues', 'NoSQL']

const REQUIREMENTS = [
  'Tweets de ate 280 caracteres',
  'Seguir / deixar de seguir',
  'Home timeline ordenada por tempo',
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
 * A coluna da direita. No X seria "O que esta acontecendo"; aqui e o material
 * do exercicio, que era a home inteira antes de existir um feed de verdade.
 *
 * O pipeline fica vertical: e o que cabe em 350px, e ler de cima para baixo
 * combina com a ordem dos passos.
 */
export function ArchitecturePanel() {
  return (
    <div className="architecture">
      <div className="architecture__subjects">
        {SUBJECTS.map((subject) => (
          <Chip key={subject}>{subject}</Chip>
        ))}
      </div>

      <Card title="Requisitos">
        <ul className="architecture__requirements">
          {REQUIREMENTS.map((requirement) => (
            <li key={requirement}>{requirement}</li>
          ))}
        </ul>
      </Card>

      <Card title="Quando voce tuita">
        <div className="architecture__pipeline">
          {PIPELINE.map(({ label, role, note, edge }) => (
            <div className="architecture__step" key={label}>
              <PipelineNode label={label} role={role} note={note} />
              {edge && <Chip variant="edge">{edge}</Chip>}
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
