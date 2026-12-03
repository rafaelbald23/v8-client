import { useState, useEffect } from 'react'
import { api } from '../../utils/api.js'
import AnaliseMotor from './AnaliseMotor.jsx'

function fmt(v) {
  return Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}
function fmtDate(d) {
  if (!d) return 'ÔÇö'
  return new Date(d).toLocaleDateString('pt-BR')
}

const STATUS_CFG = {
  aguardando_analise: { label: 'Aguardando', cls: 'badge badge--warning' },
  em_analise:         { label: 'Em an├ílise', cls: 'badge badge--info'    },
  aprovada:           { label: 'Aprovada',   cls: 'badge badge--success' },
  recusada:           { label: 'Recusada',   cls: 'badge badge--danger'  },
  aguardando_contrato:{ label: 'Contrato',   cls: 'badge badge--info'    },
}

// ÔöÇÔöÇ Dossi├¬ + Decis├úo ÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇ
function DossieModal({ solicitacaoId, onClose, onDecisao }) {
  const [dossie,  setDossie]  = useState(null)
  const [loading, setLoading] = useState(true)
  const [aba,     setAba]     = useState('dados') // dados | analise | decisao | historico
  const [decisao, setDecisao] = useState({ decisao: 'aprovar', motivo: '', taxa_juros_mes: '3.5' })
  const [salvando, setSalvando] = useState(false)
  const [msg, setMsg] = useState('')
  const [erro, setErro] = useState('')
  const [showMotor, setShowMotor] = useState(false)

  useEffect(() => {
    api.get(`/api/central/${solicitacaoId}`)
      .then(d => setDossie(d))
      .catch(e => setErro(e.message))
      .finally(() => setLoading(false))
  }, [solicitacaoId])

  async function handleDecisao(e) {
    e.preventDefault()
    if (!decisao.motivo.trim()) return setErro('Informe o motivo')
    setSalvando(true); setErro(''); setMsg('')
    try {
      await api.post(`/api/central/${solicitacaoId}/decisao`, {
        ...decisao,
        taxa_juros_mes: parseFloat(decisao.taxa_juros_mes) / 100 || null,
      })
      setMsg(`Decis├úo registrada: ${decisao.decisao.replace(/_/g, ' ')}`)
      setTimeout(() => { onDecisao(); onClose() }, 1500)
    } catch (e) { setErro(e.message) }
    finally { setSalvando(false) }
  }

  const sol = dossie?.solicitacao

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal--lg" onClick={e => e.stopPropagation()}>
        <div className="modal__header">
          <div>
            <h2 className="modal__title">Central de An├ílise</h2>
            {sol && <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{sol.tomador_nome} ┬À {fmt(sol.valor_solicitado)} ┬À {sol.prazo_meses}x</p>}
          </div>
          <button className="modal__close" onClick={onClose}>Ô£ò</button>
        </div>

        {/* Abas */}
        <div className="central-tabs">
          {['dados','analise','decisao','historico'].map(tab => (
            <button key={tab} className={`central-tab${aba === tab ? ' central-tab--active' : ''}`}
              onClick={() => setAba(tab)}>
              {{ dados: '­ƒôï Dados', analise: '­ƒºá An├ílise', decisao: 'ÔÜû´©Å Decis├úo', historico: '­ƒô£ Hist├│rico' }[tab]}
            </button>
          ))}
        </div>

        <div className="modal__body">
          {loading && <p className="text-muted">Carregando dossi├¬...</p>}
          {erro && !dossie && <div className="form-error">{erro}</div>}

          {/* ÔöÇÔöÇ ABA: Dados ÔöÇÔöÇ */}
          {aba === 'dados' && dossie && (
            <div className="analise-detalhada">
              <div className="analise-section">
                <h3>Solicita├º├úo</h3>
                <div className="analise-grid">
                  <div><span>Valor</span><strong style={{ color: 'var(--accent)', fontSize: 18 }}>{fmt(sol.valor_solicitado)}</strong></div>
                  <div><span>Prazo</span><strong>{sol.prazo_meses} meses</strong></div>
                  <div><span>Finalidade</span><strong>{sol.finalidade?.replace(/_/g, ' ') || 'ÔÇö'}</strong></div>
                  <div><span>Solicitado em</span><strong>{fmtDate(sol.criado_em)}</strong></div>
                </div>
              </div>
              <div className="analise-section">
                <h3>Tomador</h3>
                <div className="analise-grid">
                  <div><span>Nome</span><strong>{sol.tomador_nome}</strong></div>
                  <div><span>Email</span><strong>{sol.tomador_email}</strong></div>
                  <div><span>CPF/CNPJ</span><strong>{sol.cpf_cnpj || 'ÔÇö'}</strong></div>
                  <div><span>Telefone</span><strong>{sol.telefone || 'ÔÇö'}</strong></div>
                  <div><span>Profiss├úo</span><strong>{sol.profissao || 'ÔÇö'}</strong></div>
                  <div><span>Renda declarada</span><strong>{sol.renda_declarada ? fmt(sol.renda_declarada) : 'ÔÇö'}</strong></div>
                  <div><span>Localiza├º├úo</span><strong>{sol.cidade ? `${sol.cidade}/${sol.estado}` : 'ÔÇö'}</strong></div>
                  <div><span>Tempo emprego</span><strong>{sol.tempo_emprego_meses ? `${sol.tempo_emprego_meses} meses` : 'ÔÇö'}</strong></div>
                </div>
              </div>
              <div className="analise-section">
                <h3>Documentos ({dossie.documentos.length})</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {dossie.documentos.map((d, i) => (
                    <span key={i} className={`badge ${d.status === 'aprovado' ? 'badge--success' : 'badge--warning'}`}>
                      {d.tipo.replace(/_/g, ' ')}
                    </span>
                  ))}
                  {dossie.documentos.length === 0 && <p className="text-muted" style={{ fontSize: 13 }}>Nenhum documento enviado.</p>}
                </div>
              </div>
              <div className="analise-section">
                <h3>Contatos ({dossie.contatos.length})</h3>
                {dossie.contatos.map((c, i) => (
                  <div key={i} style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>
                    <strong style={{ color: 'var(--text)' }}>{c.nome}</strong> ┬À {c.relacao} ┬À {c.telefone}
                  </div>
                ))}
              </div>
              {dossie.custos.total > 0 && (
                <div className="analise-section">
                  <h3>Custo da an├ílise</h3>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                    Total: <strong style={{ color: 'var(--text)' }}>R$ {dossie.custos.total.toFixed(2)}</strong>
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ÔöÇÔöÇ ABA: An├ílise ÔöÇÔöÇ */}
          {aba === 'analise' && (
            <div style={{ textAlign: 'center', padding: '24px 0' }}>
              <p className="text-muted" style={{ marginBottom: 16 }}>Clique para abrir o Motor de An├ílise V8.</p>
              <button className="btn btn--primary" onClick={() => setShowMotor(true)}>
                ­ƒºá Abrir Motor de An├ílise
              </button>
            </div>
          )}

          {/* ÔöÇÔöÇ ABA: Decis├úo ÔöÇÔöÇ */}
          {aba === 'decisao' && sol && (
            <form onSubmit={handleDecisao} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="decisao-opcoes">
                {[
                  { v: 'aprovar',              l: 'Ô£à Aprovar investimento', cls: 'decisao-btn--aprovar'  },
                  { v: 'recusar',              l: 'ÔØî Recusar',              cls: 'decisao-btn--recusar'  },
                  { v: 'solicitar_documentos', l: '­ƒôä Solicitar documentos', cls: 'decisao-btn--docs'    },
                ].map(op => (
                  <button key={op.v} type="button"
                    className={`decisao-btn ${op.cls} ${decisao.decisao === op.v ? 'decisao-btn--selected' : ''}`}
                    onClick={() => setDecisao(d => ({ ...d, decisao: op.v }))}>
                    {op.l}
                  </button>
                ))}
              </div>

              {decisao.decisao === 'aprovar' && (
                <label className="form-label" style={{ maxWidth: 240 }}>
                  Taxa de juros mensal (%)
                  <input className="form-input" type="number" step="0.1" min="0.1" max="30"
                    value={decisao.taxa_juros_mes}
                    onChange={e => setDecisao(d => ({ ...d, taxa_juros_mes: e.target.value }))} />
                </label>
              )}

              <label className="form-label">
                Motivo / justificativa *
                <textarea className="form-input" rows={4} required
                  placeholder="Descreva o motivo da sua decis├úo..."
                  value={decisao.motivo}
                  onChange={e => setDecisao(d => ({ ...d, motivo: e.target.value }))}
                  style={{ resize: 'vertical' }} />
              </label>

              {erro && <div className="form-error">{erro}</div>}
              {msg  && <div className="form-success">{msg}</div>}

              <div className="form-actions">
                <button type="submit" className="btn btn--primary" disabled={salvando}>
                  {salvando ? 'Registrando...' : 'Confirmar decis├úo'}
                </button>
              </div>
            </form>
          )}

          {/* ÔöÇÔöÇ ABA: Hist├│rico ÔöÇÔöÇ */}
          {aba === 'historico' && (
            <div>
              {dossie?.historico.length === 0 && <p className="text-muted">Nenhuma a├º├úo registrada ainda.</p>}
              {dossie?.historico.map((h, i) => (
                <div key={i} className="historico-item">
                  <div className="historico-item__header">
                    <span className="historico-item__acao">{h.acao.replace(/_/g, ' ')}</span>
                    <span className="historico-item__data">{new Date(h.criado_em).toLocaleString('pt-BR')}</span>
                  </div>
                  <p className="historico-item__resp">por {h.responsavel || 'Sistema'}</p>
                  {h.detalhe?.motivo && (
                    <p className="historico-item__motivo">&ldquo;{h.detalhe.motivo}&rdquo;</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showMotor && sol && (
        <AnaliseMotor
          solicitacaoId={solicitacaoId}
          tomadorNome={sol.tomador_nome}
          onClose={() => setShowMotor(false)}
        />
      )}
    </div>
  )
}

// ÔöÇÔöÇ P├ígina principal ÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇ
export default function CentralAnalise() {
  const [solicitacoes, setSolicitacoes] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalId, setModalId] = useState(null)

  async function load() {
    setLoading(true)
    try {
      const data = await api.get('/api/central')
      setSolicitacoes(data.solicitacoes)
    } catch { /* silencia */ }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Central de An├ílise</h1>
        <p className="page-subtitle">Analise solicita├º├Áes e tome decis├Áes de investimento</p>
      </div>

      {loading && <p className="text-muted">Carregando...</p>}

      {!loading && solicitacoes.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <p className="text-muted">Nenhuma solicita├º├úo dispon├¡vel.</p>
        </div>
      )}

      <div className="sol-lista">
        {solicitacoes.map(sol => {
          const cfg = STATUS_CFG[sol.status] || { label: sol.status, cls: 'badge badge--info' }
          return (
            <div key={sol.id} className="sol-card" style={{ cursor: 'pointer' }}
              onClick={() => setModalId(sol.id)}>
              <div className="sol-card__header">
                <div className="sol-card__info">
                  <span className="sol-card__valor">{fmt(sol.valor_solicitado)}</span>
                  <span className="sol-card__sub">{sol.tomador_nome} ┬À {sol.prazo_meses}x ┬À {fmtDate(sol.criado_em)}</span>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  {Number(sol.analises_feitas) > 0 && <span className="badge badge--info">­ƒºá Analisada</span>}
                  <span className={cfg.cls}>{cfg.label}</span>
                </div>
              </div>
              {(sol.renda_declarada || sol.profissao) && (
                <div className="sol-card__pre-grid" style={{ marginTop: 8 }}>
                  {sol.renda_declarada && <div><span className="sol-card__pre-label">Renda</span><span className="sol-card__pre-value">{fmt(sol.renda_declarada)}</span></div>}
                  {sol.profissao && <div><span className="sol-card__pre-label">Profiss├úo</span><span className="sol-card__pre-value">{sol.profissao}</span></div>}
                  {sol.cidade && <div><span className="sol-card__pre-label">Local</span><span className="sol-card__pre-value">{sol.cidade}/{sol.estado}</span></div>}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {modalId && (
        <DossieModal
          solicitacaoId={modalId}
          onClose={() => setModalId(null)}
          onDecisao={load}
        />
      )}
    </div>
  )
}
