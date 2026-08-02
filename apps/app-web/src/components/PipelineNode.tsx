import './PipelineNode.css'

/**
 * O papel do no, nao o nome dele: e o que decide a cor da borda.
 *
 * - `client`   — quem origina o request
 * - `edge`     — borda da rede (load balancer)
 * - `compute`  — processo sem estado (app server, worker)
 * - `stateful` — peca com estado (fila, cache, banco)
 */
export type NodeRole = 'client' | 'edge' | 'compute' | 'stateful'

interface PipelineNodeProps {
  label: string
  role: NodeRole
  /** Numero de replicas, como no simulador. */
  replicas?: number
  note?: string
}

export function PipelineNode({
  label,
  role,
  replicas = 1,
  note,
}: PipelineNodeProps) {
  return (
    <div className={`node node--${role}`}>
      <span className="node__label">{label}</span>
      <span className="node__meta">
        {replicas} rep{note && ` · ${note}`}
      </span>
    </div>
  )
}
