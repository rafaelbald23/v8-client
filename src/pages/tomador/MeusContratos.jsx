import { useState, useEffect } from 'react'
import { api } from '../../utils/api.js'

function fmt(v) { return Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}) }
function fmtDate(d) { if(!d) return 'ÔÇö'; return new Date(d).toLocaleDateString('pt-BR') }

export default function MeusContratos() {
  const [contratos, setContratos] = useState([])
  const [loading,   setLoading]   = useState(true)
  const [assinando, setAssinando] = useState(null)
  const [msg,       setMsg]       = useState('')

  async function load() {
    try {
      // Tomador busca contratos via solicita├º├Áes
      const data = await api.get('/api/solicitacoes/minhas')
      setContratos(data.solicitacoes.filter(s => ['aprovada','aguardando_contrato','contrato_assinado','desembolsada'].includes(s.status)))
    } catch { /* silencia */ }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  async function handleAssinar(contratoId) {
    setAssinando(contratoId)
    try {
      await api.post(`/api/contratos/${contratoId}/assinar`)
      setMsg('Contrato assinado com sucesso!')
      await load()
      setTimeout(() => setMsg(''), 3000)
    } catch (e) { setMsg(e.message) }
    finally { setAssinando(null) }
  }

  const STATUS = {
    aprovada:            { label: 'Aprovada ÔÇö aguardando contrato', cls: 'badge badge--success' },
    aguardando_contrato: { label: 'Contrato pendente de assinatura', cls: 'badge badge--warning' },
    contrato_assinado:   { label: 'Contrato assinado', cls: 'badge badge--info' },
    desembolsada:        { label: 'Dinheiro na conta', cls: 'badge badge--success' },
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Meus contratos</h1>
        <p className="page-subtitle">Acompanhe suas solicita├º├Áes aprovadas</p>
      </div>

      {msg && <div className="form-success" style={{ marginTop: 16 }}>{msg}</div>}
      {loading && <p className="text-muted">Carregando...</p>}

      {!loading && contratos.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <p className="text-muted">Nenhuma solicita├º├úo aprovada ainda.</p>
        </div>
      )}

      <div className="sol-lista">
        {contratos.map(sol => {
          const cfg = STATUS[sol.status] || { label: sol.status, cls: 'badge badge--info' }
          return (
            <div key={sol.id} className="sol-card">
              <div className="sol-card__header">
                <div className="sol-card__info">
                  <span className="sol-card__valor">{fmt(sol.valor_solicitado)}</span>
                  <span className="sol-card__sub">{sol.prazo_meses} meses ┬À {fmtDate(sol.criado_em)}</span>
                </div>
                <span className={cfg.cls}>{cfg.label}</span>
              </div>

              {sol.finalidade && (
                <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                  Finalidade: {sol.finalidade.replace(/_/g, ' ')}
                </p>
              )}

              {/* Bot├úo de assinar quando h├í contrato gerado pendente */}
              {sol.status === 'aguardando_contrato' && sol.contrato_id && (
                <div style={{ marginTop: 12 }}>
                  <button className="btn btn--primary"
                    disabled={assinando === sol.contrato_id}
                    onClick={() => handleAssinar(sol.contrato_id)}>
                    {assinando === sol.contrato_id ? 'Assinando...' : 'Assinar contrato'}
                  </button>
                </div>
              )}

              {sol.status === 'desembolsada' && (
                <div className="form-success" style={{ marginTop: 8, fontSize: 13 }}>
                  Dinheiro depositado na sua conta.
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
