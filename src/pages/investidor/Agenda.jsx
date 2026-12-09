import { useState, useEffect } from 'react'
import { api } from '../../utils/api.js'

function fmtDate(d) { if(!d) return 'ÔÇö'; return new Date(d).toLocaleDateString('pt-BR') }

const TIPO_LABEL = { cobranca:'Cobran├ºa', follow_up:'Follow-up', negociacao:'Negocia├º├úo', outro:'Outro' }
const CANAL_LABEL = { whatsapp:'WhatsApp', telefone:'Telefone', email:'Email', presencial:'Presencial' }

export default function Agenda() {
  const [agenda,   setAgenda]   = useState([])
  const [loading,  setLoading]  = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form,     setForm]     = useState({ tomador_id:'', data_contato:'', tipo:'cobranca', canal:'whatsapp', notas:'' })
  const [clientes, setClientes] = useState([])
  const [saving,   setSaving]   = useState(false)

  async function load() {
    setLoading(true)
    try {
      const [ag, cl] = await Promise.all([
        api.get('/api/cobrancas/agenda'),
        api.get('/api/contratos/clientes'),
      ])
      setAgenda(ag.agenda)
      setClientes(cl.clientes)
    } catch { /* silencia */ }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  async function handleSalvar(e) {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post('/api/cobrancas/agenda', form)
      setShowForm(false)
      setForm({ tomador_id:'', data_contato:'', tipo:'cobranca', canal:'whatsapp', notas:'' })
      await load()
    } catch { /* silencia */ }
    finally { setSaving(false) }
  }

  async function handleConcluir(id) {
    await api.patch(`/api/cobrancas/agenda/${id}/concluir`, {})
    setAgenda(prev => prev.map(a => a.id===id ? {...a, concluido:true} : a))
  }

  const pendentes  = agenda.filter(a => !a.concluido)
  const concluidos = agenda.filter(a => a.concluido)

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Agenda de cobran├ºas</h1>
          <p className="page-subtitle">{pendentes.length} contato(s) pendente(s)</p>
        </div>
        <button className="btn btn--primary" onClick={() => setShowForm(v => !v)}>
          {showForm ? 'Cancelar' : '+ Agendar contato'}
        </button>
      </div>

      {/* Formul├írio */}
      {showForm && (
        <div className="card">
          <h2 className="section-title">Novo agendamento</h2>
          <form onSubmit={handleSalvar}>
            <div className="form-grid">
              <label className="form-label">
                Cliente *
                <select className="form-input" required value={form.tomador_id}
                  onChange={e => setForm(f => ({...f, tomador_id: e.target.value}))}>
                  <option value="">Selecione...</option>
                  {clientes.map(c => <option key={c.tomador_id} value={c.tomador_id}>{c.name}</option>)}
                </select>
              </label>
              <label className="form-label">
                Data do contato *
                <input className="form-input" type="date" required value={form.data_contato}
                  onChange={e => setForm(f => ({...f, data_contato: e.target.value}))} />
              </label>
              <label className="form-label">
                Tipo
                <select className="form-input" value={form.tipo}
                  onChange={e => setForm(f => ({...f, tipo: e.target.value}))}>
                  {Object.entries(TIPO_LABEL).map(([v,l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </label>
              <label className="form-label">
                Canal
                <select className="form-input" value={form.canal}
                  onChange={e => setForm(f => ({...f, canal: e.target.value}))}>
                  {Object.entries(CANAL_LABEL).map(([v,l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </label>
              <label className="form-label form-label--full">
                Observa├º├Áes
                <textarea className="form-input" rows={2} value={form.notas}
                  onChange={e => setForm(f => ({...f, notas: e.target.value}))} />
              </label>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn--primary" disabled={saving}>
                {saving ? 'Salvando...' : 'Salvar agendamento'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista pendentes */}
      {loading && <p className="text-muted" style={{ marginTop:16 }}>Carregando...</p>}

      {pendentes.length > 0 && (
        <div className="card" style={{ marginTop:16 }}>
          <h2 className="section-title">Pendentes ({pendentes.length})</h2>
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {pendentes.map(a => (
              <div key={a.id} className="agenda-item">
                <div className="agenda-item__info">
                  <span className="agenda-item__nome">{a.tomador_nome}</span>
                  <span className="agenda-item__meta">
                    {fmtDate(a.data_contato)} ┬À {TIPO_LABEL[a.tipo]} ┬À {CANAL_LABEL[a.canal]}
                    {a.telefone && ` ┬À ${a.telefone}`}
                  </span>
                  {a.notas && <span className="agenda-item__notas">{a.notas}</span>}
                </div>
                <button className="btn btn--secondary" style={{ fontSize:12, padding:'6px 12px', flexShrink:0 }}
                  onClick={() => handleConcluir(a.id)}>
                  Concluir
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Conclu├¡dos */}
      {concluidos.length > 0 && (
        <div className="card" style={{ marginTop:16 }}>
          <h2 className="section-title" style={{ color:'var(--text-muted)' }}>Conclu├¡dos ({concluidos.length})</h2>
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {concluidos.map(a => (
              <div key={a.id} style={{ display:'flex', justifyContent:'space-between', fontSize:13, color:'var(--text-muted)', padding:'8px 0', borderBottom:'1px solid var(--border)' }}>
                <span>{a.tomador_nome} ┬À {fmtDate(a.data_contato)}</span>
                <span className="badge badge--success">Conclu├¡do</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
