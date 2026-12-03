import { useState, useEffect } from 'react'
import { api } from '../../utils/api.js'

function fmt(v) { return Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}) }
function fmtDate(d) { if(!d) return 'ÔÇö'; return new Date(d).toLocaleDateString('pt-BR') }

const STATUS_CONTRATO = {
  ativo:        { label: 'Ativo',        cls: 'badge badge--success' },
  inadimplente: { label: 'Inadimplente', cls: 'badge badge--danger'  },
  quitado:      { label: 'Quitado',      cls: 'badge badge--info'    },
}

function ClienteModal({ cliente, onClose }) {
  const [contrato, setContrato] = useState(null)
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    api.get(`/api/contratos/${cliente.contrato_id}`)
      .then(d => setContrato(d))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [cliente.contrato_id])

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal--lg" onClick={e => e.stopPropagation()}>
        <div className="modal__header">
          <div>
            <h2 className="modal__title">{cliente.name}</h2>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{cliente.email}</p>
          </div>
          <button className="modal__close" onClick={onClose}>x</button>
        </div>
        <div className="modal__body">
          {loading && <p className="text-muted">Carregando...</p>}

          <div className="analise-section">
            <h3>Dados do cliente</h3>
            <div className="analise-grid">
              <div><span>CPF/CNPJ</span><strong>{cliente.cpf_cnpj || 'ÔÇö'}</strong></div>
              <div><span>Telefone</span><strong>{cliente.telefone || 'ÔÇö'}</strong></div>
              <div><span>WhatsApp</span><strong>{cliente.whatsapp || 'ÔÇö'}</strong></div>
              <div><span>Localiza├º├úo</span><strong>{cliente.cidade ? `${cliente.cidade}/${cliente.estado}` : 'ÔÇö'}</strong></div>
              <div><span>Profiss├úo</span><strong>{cliente.profissao || 'ÔÇö'}</strong></div>
              <div><span>Renda declarada</span><strong>{cliente.renda_declarada ? fmt(cliente.renda_declarada) : 'ÔÇö'}</strong></div>
            </div>
          </div>

          <div className="analise-section">
            <h3>Contrato</h3>
            <div className="analise-grid">
              <div><span>Valor</span><strong style={{ color:'var(--accent)', fontSize:18 }}>{fmt(cliente.valor)}</strong></div>
              <div><span>Prazo</span><strong>{cliente.prazo_meses} meses</strong></div>
              <div><span>Taxa</span><strong>{(Number(cliente.taxa_juros_mes)*100).toFixed(2)}% a.m.</strong></div>
              <div><span>Desembolsado em</span><strong>{fmtDate(cliente.desembolsado_em)}</strong></div>
            </div>
          </div>

          {contrato?.parcelas && (
            <div className="analise-section">
              <h3>Parcelas ({contrato.parcelas.length})</h3>
              <div className="calc-tabela-wrap">
                <table className="calc-tabela">
                  <thead>
                    <tr><th>#</th><th>Vencimento</th><th>Valor</th><th>Status</th><th>Pago em</th></tr>
                  </thead>
                  <tbody>
                    {contrato.parcelas.map(p => (
                      <tr key={p.id}>
                        <td>{p.numero}</td>
                        <td style={{ textAlign:'left' }}>{fmtDate(p.vencimento)}</td>
                        <td>{fmt(p.valor)}</td>
                        <td>
                          <span className={
                            p.status==='paga' ? 'badge badge--success' :
                            p.status==='atrasada' ? 'badge badge--danger' : 'badge badge--warning'
                          }>{p.status}</span>
                        </td>
                        <td>{fmtDate(p.pago_em)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Clientes() {
  const [clientes, setClientes] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [modal,    setModal]    = useState(null)

  useEffect(() => {
    api.get('/api/contratos/clientes')
      .then(d => setClientes(d.clientes))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Clientes</h1>
        <p className="page-subtitle">Tomadores com contratos ativos, quitados ou inadimplentes</p>
      </div>

      {loading && <p className="text-muted">Carregando...</p>}

      {!loading && clientes.length === 0 && (
        <div className="card" style={{ textAlign:'center', padding:40 }}>
          <p className="text-muted">Nenhum cliente com contrato desembolsado ainda.</p>
        </div>
      )}

      <div className="sol-lista">
        {clientes.map(cli => {
          const cfg = STATUS_CONTRATO[cli.contrato_status] || { label: cli.contrato_status, cls: 'badge badge--info' }
          return (
            <div key={cli.tomador_id} className="sol-card" style={{ cursor:'pointer' }}
              onClick={() => setModal(cli)}>
              <div className="sol-card__header">
                <div className="sol-card__info">
                  <span className="sol-card__valor">{cli.name}</span>
                  <span className="sol-card__sub">{cli.email} ┬À {cli.telefone || 'ÔÇö'}</span>
                </div>
                <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                  <span style={{ fontSize:13, color:'var(--accent)', fontWeight:600 }}>{fmt(cli.valor)}</span>
                  <span className={cfg.cls}>{cfg.label}</span>
                </div>
              </div>
              <div className="sol-card__pre-grid" style={{ marginTop:8 }}>
                <div><span className="sol-card__pre-label">Profiss├úo</span><span className="sol-card__pre-value">{cli.profissao||'ÔÇö'}</span></div>
                <div><span className="sol-card__pre-label">Cidade</span><span className="sol-card__pre-value">{cli.cidade||'ÔÇö'}</span></div>
                <div><span className="sol-card__pre-label">Desembolsado</span><span className="sol-card__pre-value">{fmtDate(cli.desembolsado_em)}</span></div>
                <div><span className="sol-card__pre-label">Prazo</span><span className="sol-card__pre-value">{cli.prazo_meses}x</span></div>
              </div>
            </div>
          )
        })}
      </div>

      {modal && <ClienteModal cliente={modal} onClose={() => setModal(null)} />}
    </div>
  )
}
