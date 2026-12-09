import { useState } from 'react'
import { useSolicitacoesInvestidor, usePreAnalise, useAnaliseDetalhada } from '../../hooks/useSolicitacoes.js'
import { usePagamentoAnalise } from '../../hooks/usePagamento.js'

function fmt(v) {
  return Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

const STATUS_CFG = {
  aguardando_analise: { label: 'Aguardando an├ílise', cls: 'badge badge--warning' },
  em_analise:         { label: 'Em an├ílise',          cls: 'badge badge--info'    },
}

// ÔöÇÔöÇ Card de pr├®-an├ílise ÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇ
function PreAnaliseCard({ sol, onVerDetalhes }) {
  const { dados, loading } = usePreAnalise(sol.id)

  return (
    <div className="sol-card">
      <div className="sol-card__header">
        <div className="sol-card__info">
          <span className="sol-card__valor">{fmt(sol.valor_solicitado)}</span>
          <span className="sol-card__sub">{sol.prazo_meses} meses ┬À {sol.tomador_nome}</span>
        </div>
        <span className={STATUS_CFG[sol.status]?.cls || 'badge badge--info'}>
          {STATUS_CFG[sol.status]?.label || sol.status}
        </span>
      </div>

      {loading ? (
        <p className="text-muted" style={{ fontSize: 13 }}>Carregando pr├®-an├ílise...</p>
      ) : dados && (
        <div className="sol-card__pre">
          <div className="sol-card__pre-grid">
            <div>
              <span className="sol-card__pre-label">Renda declarada</span>
              <span className="sol-card__pre-value">{dados.renda_declarada ? fmt(dados.renda_declarada) : 'ÔÇö'}</span>
            </div>
            <div>
              <span className="sol-card__pre-label">Profiss├úo</span>
              <span className="sol-card__pre-value">{dados.profissao || 'ÔÇö'}</span>
            </div>
            <div>
              <span className="sol-card__pre-label">Localiza├º├úo</span>
              <span className="sol-card__pre-value">{dados.cidade ? `${dados.cidade}/${dados.estado}` : 'ÔÇö'}</span>
            </div>
            <div>
              <span className="sol-card__pre-label">Documentos</span>
              <span className="sol-card__pre-value">{dados.docs_aprovados}/{dados.docs_enviados} aprovados</span>
            </div>
          </div>
        </div>
      )}

      <div className="sol-card__actions">
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          An├ílise detalhada: <strong style={{ color: 'var(--accent)' }}>R$ 2,00</strong>
        </span>
        <button className="btn btn--primary" style={{ fontSize: 13, padding: '7px 16px' }}
          onClick={() => onVerDetalhes(sol.id)}>
          Ver an├ílise completa ÔåÆ
        </button>
      </div>
    </div>
  )
}

// ÔöÇÔöÇ Modal de an├ílise detalhada ÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇ
function AnaliseModal({ solicitacaoId, onClose }) {
  const { order, loading: loadPag, error: errPag, pago, gerarCobranca } = usePagamentoAnalise(solicitacaoId)
  const { analise, loading: loadAn, error: errAn, buscar } = useAnaliseDetalhada(solicitacaoId, pago)

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal__header">
          <h2 className="modal__title">An├ílise detalhada</h2>
          <button className="modal__close" onClick={onClose}>Ô£ò</button>
        </div>

        <div className="modal__body">
          {!pago && !analise && (
            <div style={{ textAlign: 'center', padding: '24px 0' }}>
              <p style={{ fontSize: 14, marginBottom: 16 }}>
                Para ver a an├ílise completa do tomador, pague <strong style={{ color: 'var(--accent)' }}>R$ 2,00</strong> via Pix.
              </p>
              {errPag && <div className="form-error">{errPag}</div>}
              {!order ? (
                <button className="btn btn--primary" onClick={gerarCobranca} disabled={loadPag}>
                  {loadPag ? 'Gerando...' : 'Pagar R$ 2,00 e ver an├ílise'}
                </button>
              ) : (
                <div>
                  <p className="text-muted" style={{ fontSize: 13, marginBottom: 12 }}>Aguardando pagamento...</p>
                  {order.pix_qr_code && (
                    <img src={order.pix_qr_code} alt="QR Code" style={{ width: 160, margin: '0 auto 12px', display: 'block' }} />
                  )}
                  {order.pix_copia_cola && (
                    <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 12px', fontSize: 11, wordBreak: 'break-all', color: 'var(--text-muted)' }}>
                      {order.pix_copia_cola}
                    </div>
                  )}
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>
                    Esta p├ígina atualiza automaticamente ap├│s o pagamento.
                  </p>
                </div>
              )}
            </div>
          )}

          {pago && loadAn && <p className="text-muted">Carregando an├ílise...</p>}
          {errAn && <div className="form-error">{errAn}</div>}

          {analise && (
            <div className="analise-detalhada">
              <div className="analise-section">
                <h3>Dados pessoais</h3>
                <div className="analise-grid">
                  <div><span>Nome</span><strong>{analise.tomador_nome}</strong></div>
                  <div><span>Email</span><strong>{analise.tomador_email}</strong></div>
                  <div><span>CPF/CNPJ</span><strong>{analise.cpf_cnpj || 'ÔÇö'}</strong></div>
                  <div><span>Telefone</span><strong>{analise.telefone || 'ÔÇö'}</strong></div>
                  <div><span>WhatsApp</span><strong>{analise.whatsapp || 'ÔÇö'}</strong></div>
                  <div><span>Localiza├º├úo</span><strong>{analise.cidade ? `${analise.cidade}/${analise.estado}` : 'ÔÇö'}</strong></div>
                </div>
              </div>

              <div className="analise-section">
                <h3>Profissional & Financeiro</h3>
                <div className="analise-grid">
                  <div><span>Profiss├úo</span><strong>{analise.profissao || 'ÔÇö'}</strong></div>
                  <div><span>Empresa</span><strong>{analise.empresa_empregadora || 'ÔÇö'}</strong></div>
                  <div><span>Renda declarada</span><strong>{analise.renda_declarada ? fmt(analise.renda_declarada) : 'ÔÇö'}</strong></div>
                  <div><span>Tempo de emprego</span><strong>{analise.tempo_emprego_meses ? `${analise.tempo_emprego_meses} meses` : 'ÔÇö'}</strong></div>
                </div>
              </div>

              {analise.documentos?.length > 0 && (
                <div className="analise-section">
                  <h3>Documentos ({analise.documentos.length})</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {analise.documentos.map((d, i) => (
                      <span key={i} className={`badge ${d.status === 'aprovado' ? 'badge--success' : 'badge--warning'}`}>
                        {d.tipo.replace(/_/g, ' ')}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {analise.contatos?.length > 0 && (
                <div className="analise-section">
                  <h3>Contatos ({analise.contatos.length})</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {analise.contatos.map((c, i) => (
                      <div key={i} style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                        <strong style={{ color: 'var(--text)' }}>{c.nome}</strong> ┬À {c.relacao} ┬À {c.telefone}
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

// ÔöÇÔöÇ P├ígina principal ÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇ
export default function Solicitacoes() {
  const { solicitacoes, total, loading, error } = useSolicitacoesInvestidor()
  const [modalId, setModalId] = useState(null)

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Solicita├º├Áes dispon├¡veis</h1>
          <p className="page-subtitle">{total} solicita├º├úo(├Áes) aguardando an├ílise</p>
        </div>
      </div>

      {error   && <div className="form-error">{error}</div>}
      {loading && <p className="text-muted">Carregando...</p>}

      {!loading && solicitacoes.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <p className="text-muted">Nenhuma solicita├º├úo dispon├¡vel no momento.</p>
        </div>
      )}

      <div className="sol-lista">
        {solicitacoes.map(sol => (
          <PreAnaliseCard key={sol.id} sol={sol} onVerDetalhes={setModalId} />
        ))}
      </div>

      {modalId && (
        <AnaliseModal solicitacaoId={modalId} onClose={() => setModalId(null)} />
      )}
    </div>
  )
}
