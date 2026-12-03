import { useState } from 'react'
import { useAnalise } from '../../hooks/useAnalise.js'

function fmt(v) {
  return Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function ScoreGauge({ score, risco }) {
  const angle = (score / 100) * 180 - 90
  const cor = risco?.cor || '#6366f1'
  return (
    <div className="score-gauge">
      <div className="score-gauge__arc">
        <svg viewBox="0 0 200 110" width="200">
          <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="var(--border)" strokeWidth="16" strokeLinecap="round" />
          <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke={cor} strokeWidth="16" strokeLinecap="round"
            strokeDasharray={`${(score / 100) * 251} 251`} />
          <text x="100" y="92" textAnchor="middle" fontSize="32" fontWeight="800" fill={cor}>{score}</text>
          <text x="100" y="108" textAnchor="middle" fontSize="11" fill="var(--text-muted)">{risco?.label}</text>
        </svg>
      </div>
    </div>
  )
}

function PadraoItem({ tipo, severity, descricao }) {
  const cores = { alta: 'var(--danger)', media: 'var(--warning)', baixa: 'var(--success)' }
  const icones = { alta: '­ƒö┤', media: '­ƒƒí' }
  return (
    <div className="padrao-item" style={{ borderLeftColor: cores[severity] || 'var(--border)' }}>
      <span>{icones[severity] || '­ƒƒí'}</span>
      <span style={{ fontSize: 13 }}>{descricao}</span>
    </div>
  )
}

// ÔöÇÔöÇ Entrada manual de transa├º├Áes (modo demo) ÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇ
const TRANSACOES_DEMO = [
  { data: '2026-11-01', valor:  5200, descricao: 'SALARIO EMPRESA XYZ' },
  { data: '2026-11-02', valor: -1200, descricao: 'ALUGUEL IMOVEL' },
  { data: '2026-11-05', valor:  -450, descricao: 'SUPERMERCADO EXTRA' },
  { data: '2026-11-08', valor:  -380, descricao: 'PARCELA FINANCIAMENTO' },
  { data: '2026-11-10', valor:   -80, descricao: 'UBER VIAGEM' },
  { data: '2026-11-12', valor:  -250, descricao: 'RESTAURANTE' },
  { data: '2026-11-15', valor:  -120, descricao: 'FARMACIA DROGASIL' },
  { data: '2026-11-18', valor:   -50, descricao: 'NETFLIX SPOTIFY' },
  { data: '2026-11-20', valor:  -200, descricao: 'PIX TRANSFERENCIA' },
  { data: '2026-11-25', valor:  -150, descricao: 'ACADEMIA' },
]

export default function AnaliseMotor({ solicitacaoId, tomadorNome, onClose }) {
  const { analise, loading, error, processar } = useAnalise()
  const [usarDemo, setUsarDemo] = useState(true)

  async function handleProcessar() {
    const transacoes = usarDemo ? TRANSACOES_DEMO : []
    await processar(solicitacaoId, transacoes)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal--lg" onClick={e => e.stopPropagation()}>
        <div className="modal__header">
          <h2 className="modal__title">­ƒºá Motor de An├ílise ÔÇö {tomadorNome}</h2>
          <button className="modal__close" onClick={onClose}>Ô£ò</button>
        </div>
        <div className="modal__body">
          {!analise && !loading && (
            <div style={{ textAlign: 'center', padding: '32px 0' }}>
              <p className="text-muted" style={{ marginBottom: 16 }}>
                O motor V8 analisa as transa├º├Áes do tomador e gera o score de cr├®dito.
              </p>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center', fontSize: 13, marginBottom: 20, cursor: 'pointer' }}>
                <input type="checkbox" checked={usarDemo} onChange={e => setUsarDemo(e.target.checked)} />
                Usar dados de demonstra├º├úo (extrato simulado)
              </label>
              {error && <div className="form-error">{error}</div>}
              <button className="btn btn--primary" onClick={handleProcessar}>
                ÔûÂ Iniciar an├ílise
              </button>
            </div>
          )}

          {loading && (
            <div style={{ textAlign: 'center', padding: 40 }}>
              <p style={{ fontSize: 14, color: 'var(--accent)' }}>ÔÜÖ´©Å Processando an├ílise...</p>
              <p className="text-muted" style={{ fontSize: 12, marginTop: 8 }}>Categorizando transa├º├Áes, calculando renda e gerando score...</p>
            </div>
          )}

          {analise && (
            <div className="analise-motor">
              {/* Score */}
              <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <ScoreGauge score={analise.score} risco={analise.risco} />
                <div style={{ flex: 1 }}>
                  <div className="analise-grid" style={{ marginBottom: 16 }}>
                    <div><span>Valor solicitado</span><strong>{fmt(analise.valor_solicitado)}</strong></div>
                    <div><span>Prazo</span><strong>{analise.prazo_meses} meses</strong></div>
                    <div><span>Comprometimento est.</span><strong>{analise.comprometimento_estimado ? `${analise.comprometimento_estimado}%` : 'ÔÇö'}</strong></div>
                    <div><span>Custo da an├ílise</span><strong style={{ color: 'var(--text-muted)' }}>R$ {Number(analise.custo_analise).toFixed(2)}</strong></div>
                  </div>
                </div>
              </div>

              {/* Renda */}
              <div className="analise-section">
                <h3>­ƒÆ░ Resumo financeiro</h3>
                <div className="analise-grid">
                  <div><span>Total cr├®ditos</span><strong style={{ color: 'var(--success)' }}>{fmt(analise.renda.total_creditos)}</strong></div>
                  <div><span>Total d├®bitos</span><strong style={{ color: 'var(--danger)' }}>{fmt(analise.renda.total_debitos)}</strong></div>
                  <div><span>Saldo m├®dio</span><strong style={{ color: analise.renda.saldo_medio >= 0 ? 'var(--success)' : 'var(--danger)' }}>{fmt(analise.renda.saldo_medio)}</strong></div>
                  <div><span>Renda recorrente</span><strong>{fmt(analise.renda.renda_recorrente)}</strong></div>
                </div>
              </div>

              {/* Despesas por categoria */}
              {Object.keys(analise.renda.despesas_por_categoria || {}).length > 0 && (
                <div className="analise-section">
                  <h3>­ƒôè Despesas por categoria</h3>
                  <div className="categoria-grid">
                    {Object.entries(analise.renda.despesas_por_categoria).map(([cat, val]) => (
                      <div key={cat} className="categoria-item">
                        <span>{cat.replace(/_/g, ' ')}</span>
                        <strong>{fmt(val)}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Alertas */}
              {analise.padroes.alertas.length > 0 && (
                <div className="analise-section">
                  <h3>ÔÜá´©Å Alertas de risco</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {analise.padroes.alertas.map((a, i) => (
                      <PadraoItem key={i} {...a} />
                    ))}
                  </div>
                </div>
              )}

              {/* Positivos */}
              {analise.padroes.positivos.length > 0 && (
                <div className="analise-section">
                  <h3>Ô£à Pontos positivos</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {analise.padroes.positivos.map((p, i) => (
                      <div key={i} style={{ display: 'flex', gap: 8, fontSize: 13, color: 'var(--success)' }}>
                        <span>Ô£ô</span><span>{p.descricao}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
