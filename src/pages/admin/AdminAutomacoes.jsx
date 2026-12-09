import { useState, useEffect } from 'react'
import { api } from '../../utils/api.js'

const GATILHOS = [
  { v:'parcela_vencida',      l:'Parcela vencida'     },
  { v:'parcela_vence_hoje',   l:'Vence hoje'          },
  { v:'parcela_vence_amanha', l:'Vence amanha'        },
  { v:'contrato_encerrado',   l:'Contrato encerrado'  },
]
const CANAIS = [
  { v:'whatsapp', l:'WhatsApp' },
  { v:'email',    l:'Email'    },
  { v:'sms',      l:'SMS'      },
]

const VARIAVEIS = '{{nome}} · {{valor}} · {{vencimento}} · {{parcela}} · {{whatsapp}}'

export default function AdminAutomacoes() {
  const [automacoes, setAutomacoes] = useState([])
  const [logs,       setLogs]       = useState([])
  const [aba,        setAba]        = useState('lista')
  const [showForm,   setShowForm]   = useState(false)
  const [form,       setForm]       = useState({ nome:'', gatilho:'parcela_vencida', canal:'whatsapp', template:'', ativo:true })
  const [saving,     setSaving]     = useState(false)
  const [disparando, setDisparando] = useState(false)
  const [resultado,  setResultado]  = useState(null)

  async function load() {
    const [a, l] = await Promise.all([
      api.get('/api/admin/v8/automacoes').catch(() => ({ automacoes:[] })),
      api.get('/api/admin/v8/automacoes/log').catch(() => ({ logs:[] })),
    ])
    setAutomacoes(a.automacoes)
    setLogs(l.logs)
  }

  useEffect(() => { load() }, [])

  async function handleSalvar(e) {
    e.preventDefault(); setSaving(true)
    try {
      await api.post('/api/admin/v8/automacoes', form)
      setShowForm(false)
      setForm({ nome:'', gatilho:'parcela_vencida', canal:'whatsapp', template:'', ativo:true })
      await load()
    } catch { /* silencia */ }
    finally { setSaving(false) }
  }

  async function handleToggle(id, ativo) {
    await api.patch(`/api/admin/v8/automacoes/${id}`, { ativo: !ativo })
    await load()
  }

  async function handleDisparar() {
    setDisparando(true); setResultado(null)
    try {
      const r = await api.post('/api/admin/v8/automacoes/disparar', {})
      setResultado(r)
      await load()
    } catch (e) { setResultado({ erro: e.message }) }
    finally { setDisparando(false) }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Automacoes</h1>
          <p className="page-subtitle">Disparos automaticos sem intervencao manual</p>
        </div>
        <div style={{ display:'flex', gap:8 }}>
          <button className="btn btn--secondary" onClick={() => setShowForm(v => !v)}>+ Nova</button>
          <button className="btn btn--primary" onClick={handleDisparar} disabled={disparando}>
            {disparando ? 'Disparando...' : 'Disparar agora'}
          </button>
        </div>
      </div>

      {resultado && (
        <div className={resultado.erro ? 'form-error' : 'form-success'} style={{ marginTop:12 }}>
          {resultado.erro || `${resultado.disparos} disparo(s) realizado(s)`}
        </div>
      )}

      <div className="central-tabs" style={{ marginTop:16 }}>
        <button className={`central-tab${aba==='lista'?' central-tab--active':''}`} onClick={() => setAba('lista')}>Configuradas ({automacoes.length})</button>
        <button className={`central-tab${aba==='log'?' central-tab--active':''}`} onClick={() => setAba('log')}>Historico ({logs.length})</button>
      </div>

      {showForm && (
        <div className="card" style={{ marginTop:16 }}>
          <h2 className="section-title">Nova automacao</h2>
          <p style={{ fontSize:12, color:'var(--text-muted)', marginBottom:16 }}>Variaveis disponiveis: {VARIAVEIS}</p>
          <form onSubmit={handleSalvar}>
            <div className="form-grid">
              <label className="form-label form-label--full">
                Nome
                <input className="form-input" required value={form.nome} onChange={e => setForm(f => ({...f, nome:e.target.value}))} />
              </label>
              <label className="form-label">
                Gatilho
                <select className="form-input" value={form.gatilho} onChange={e => setForm(f => ({...f, gatilho:e.target.value}))}>
                  {GATILHOS.map(g => <option key={g.v} value={g.v}>{g.l}</option>)}
                </select>
              </label>
              <label className="form-label">
                Canal
                <select className="form-input" value={form.canal} onChange={e => setForm(f => ({...f, canal:e.target.value}))}>
                  {CANAIS.map(c => <option key={c.v} value={c.v}>{c.l}</option>)}
                </select>
              </label>
              <label className="form-label form-label--full">
                Template da mensagem *
                <textarea className="form-input" rows={4} required value={form.template}
                  placeholder="Ola {{nome}}, sua parcela de {{valor}} vence em {{vencimento}}."
                  onChange={e => setForm(f => ({...f, template:e.target.value}))} />
              </label>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn--secondary" onClick={() => setShowForm(false)}>Cancelar</button>
              <button type="submit" className="btn btn--primary" disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</button>
            </div>
          </form>
        </div>
      )}

      {aba === 'lista' && (
        <div className="sol-lista" style={{ marginTop:16 }}>
          {automacoes.map(a => (
            <div key={a.id} className="sol-card">
              <div className="sol-card__header">
                <div className="sol-card__info">
                  <span className="sol-card__valor">{a.nome}</span>
                  <span className="sol-card__sub">{GATILHOS.find(g=>g.v===a.gatilho)?.l} · {CANAIS.find(c=>c.v===a.canal)?.l}</span>
                  <span style={{ fontSize:12, color:'var(--text-muted)', fontStyle:'italic', marginTop:4, display:'block' }}>{a.template.slice(0,80)}...</span>
                </div>
                <div style={{ display:'flex', gap:8 }}>
                  <span className={a.ativo ? 'badge badge--success' : 'badge badge--danger'}>{a.ativo ? 'Ativa' : 'Inativa'}</span>
                  <button className="btn btn--secondary" style={{ fontSize:12, padding:'6px 12px' }}
                    onClick={() => handleToggle(a.id, a.ativo)}>
                    {a.ativo ? 'Desativar' : 'Ativar'}
                  </button>
                </div>
              </div>
            </div>
          ))}
          {automacoes.length === 0 && <div className="card" style={{ textAlign:'center', padding:40 }}><p className="text-muted">Nenhuma automacao configurada.</p></div>}
        </div>
      )}

      {aba === 'log' && (
        <div className="card" style={{ marginTop:16, padding:0, overflow:'hidden' }}>
          <table className="calc-tabela">
            <thead><tr><th style={{textAlign:'left'}}>Automacao</th><th style={{textAlign:'left'}}>Tomador</th><th>Gatilho</th><th>Status</th><th>Data</th></tr></thead>
            <tbody>
              {logs.map(l => (
                <tr key={l.id}>
                  <td style={{textAlign:'left', fontSize:13}}>{l.automacao_nome}</td>
                  <td style={{textAlign:'left', fontSize:12, color:'var(--text-muted)'}}>{l.tomador_nome}</td>
                  <td style={{fontSize:12}}>{l.gatilho}</td>
                  <td><span className={l.status==='enviado' ? 'badge badge--success' : 'badge badge--danger'}>{l.status}</span></td>
                  <td style={{fontSize:12}}>{new Date(l.criado_em).toLocaleString('pt-BR')}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {logs.length === 0 && <p className="text-muted" style={{ textAlign:'center', padding:24 }}>Nenhum disparo registrado.</p>}
        </div>
      )}
    </div>
  )
}
