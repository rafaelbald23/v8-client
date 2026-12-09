import { useState, useEffect } from 'react'
import { api } from '../../utils/api.js'

export default function AdminLGPD() {
  const [logs,     setLogs]     = useState([])
  const [loading,  setLoading]  = useState(true)
  const [excluindo, setExcluindo] = useState(null)
  const [userId,   setUserId]   = useState('')
  const [motivo,   setMotivo]   = useState('')
  const [msg,      setMsg]      = useState('')

  useEffect(() => {
    api.get('/api/admin/v8/lgpd/auditoria')
      .then(d => setLogs(d.registros))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  async function handleExcluir(e) {
    e.preventDefault()
    if (!confirm(`Anonimizar dados do usuario ${userId}? Esta acao nao pode ser desfeita.`)) return
    setExcluindo(userId)
    try {
      const r = await api.delete(`/api/admin/v8/lgpd/usuarios/${userId}`, { motivo })
      setMsg(r.mensagem || 'Dados anonimizados com sucesso')
      setUserId(''); setMotivo('')
      const d = await api.get('/api/admin/v8/lgpd/auditoria')
      setLogs(d.registros)
    } catch (e) { setMsg(`Erro: ${e.message}`) }
    finally { setExcluindo(null) }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">LGPD</h1>
        <p className="page-subtitle">Consentimentos, auditoria e direitos do titular</p>
      </div>

      {/* Exclusao */}
      <div className="card">
        <h2 className="section-title">Exclusao de dados (Art. 18 LGPD)</h2>
        <form onSubmit={handleExcluir}>
          <div className="form-grid" style={{ maxWidth:600 }}>
            <label className="form-label form-label--full">
              ID do usuario
              <input className="form-input" value={userId} required onChange={e => setUserId(e.target.value)}
                placeholder="ID do usuario a ser anonimizado" />
            </label>
            <label className="form-label form-label--full">
              Motivo da solicitacao
              <textarea className="form-input" rows={2} required value={motivo}
                onChange={e => setMotivo(e.target.value)}
                placeholder="Ex: Solicitacao do titular via email em 25/11/2026" />
            </label>
          </div>
          {msg && <div className={msg.startsWith('Erro') ? 'form-error' : 'form-success'} style={{ marginTop:8 }}>{msg}</div>}
          <div className="form-actions">
            <button type="submit" className="btn"
              style={{ background:'rgba(239,68,68,0.1)', color:'var(--danger)', border:'1px solid rgba(239,68,68,0.3)' }}
              disabled={!!excluindo}>
              {excluindo ? 'Anonimizando...' : 'Anonimizar dados'}
            </button>
          </div>
        </form>
      </div>

      {/* Trilha de auditoria */}
      <div className="card" style={{ marginTop:16, padding:0, overflow:'hidden' }}>
        <div style={{ padding:'20px 20px 12px' }}>
          <h2 className="section-title" style={{ margin:0 }}>Trilha de auditoria ({logs.length})</h2>
        </div>
        {loading && <p className="text-muted" style={{ padding:'0 20px 16px' }}>Carregando...</p>}
        <table className="calc-tabela">
          <thead><tr><th style={{textAlign:'left'}}>Acao</th><th style={{textAlign:'left'}}>Responsavel</th><th style={{textAlign:'left'}}>Tabela</th><th>Data</th></tr></thead>
          <tbody>
            {logs.map(l => (
              <tr key={l.id}>
                <td style={{ textAlign:'left', fontWeight:500, fontSize:13 }}>{l.acao}</td>
                <td style={{ textAlign:'left', fontSize:12, color:'var(--text-muted)' }}>{l.responsavel_nome || 'Sistema'}</td>
                <td style={{ textAlign:'left', fontSize:12 }}>{l.tabela} {l.registro_id ? `#${l.registro_id.slice(0,8)}` : ''}</td>
                <td style={{ fontSize:11 }}>{new Date(l.criado_em).toLocaleString('pt-BR')}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && logs.length === 0 && <p className="text-muted" style={{ textAlign:'center', padding:24 }}>Nenhum registro de auditoria.</p>}
      </div>
    </div>
  )
}
