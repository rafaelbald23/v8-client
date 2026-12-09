import { useState, useEffect } from 'react'
import { api } from '../../utils/api.js'

function fmt(v) { return Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}) }

export default function AdminServicos() {
  const [servicos, setServicos] = useState([])
  const [editando, setEditando] = useState(null)
  const [form,     setForm]     = useState({})
  const [saving,   setSaving]   = useState(false)
  const [msg,      setMsg]      = useState('')

  useEffect(() => {
    api.get('/api/admin/v8/servicos').then(d => setServicos(d.servicos)).catch(() => {})
  }, [])

  function iniciarEdicao(s) {
    setEditando(s.id)
    setForm({ nome: s.nome, descricao: s.descricao||'', valor: s.valor, ativo: s.ativo })
  }

  async function handleSalvar(id) {
    setSaving(true); setMsg('')
    try {
      const r = await api.patch(`/api/admin/v8/servicos/${id}`, form)
      setServicos(prev => prev.map(s => s.id===id ? r.servico : s))
      setEditando(null)
      setMsg('Serviço atualizado!')
      setTimeout(() => setMsg(''), 2000)
    } catch (e) { setMsg(e.message) }
    finally { setSaving(false) }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Catalogo de servicos</h1>
        <p className="page-subtitle">Parametrize os valores cobrados pela plataforma</p>
      </div>

      {msg && <div className="form-success" style={{ marginTop:12 }}>{msg}</div>}

      <div className="sol-lista" style={{ marginTop:16 }}>
        {servicos.map(s => (
          <div key={s.id} className="sol-card">
            {editando === s.id ? (
              <div className="form-grid">
                <label className="form-label form-label--full">
                  Nome
                  <input className="form-input" value={form.nome} onChange={e => setForm(f => ({...f, nome: e.target.value}))} />
                </label>
                <label className="form-label form-label--full">
                  Descricao
                  <input className="form-input" value={form.descricao} onChange={e => setForm(f => ({...f, descricao: e.target.value}))} />
                </label>
                <label className="form-label">
                  Valor (R$)
                  <input className="form-input" type="number" step="0.01" min="0" value={form.valor}
                    onChange={e => setForm(f => ({...f, valor: e.target.value}))} />
                </label>
                <label className="form-label" style={{ justifyContent:'center', flexDirection:'row', alignItems:'center', gap:8 }}>
                  <input type="checkbox" checked={form.ativo} onChange={e => setForm(f => ({...f, ativo: e.target.checked}))} />
                  Ativo
                </label>
                <div className="form-actions form-label--full" style={{ marginTop:0 }}>
                  <button className="btn btn--secondary" onClick={() => setEditando(null)}>Cancelar</button>
                  <button className="btn btn--primary" onClick={() => handleSalvar(s.id)} disabled={saving}>Salvar</button>
                </div>
              </div>
            ) : (
              <div className="sol-card__header">
                <div className="sol-card__info">
                  <span className="sol-card__valor">{s.nome}</span>
                  <span className="sol-card__sub">{s.codigo} · {s.descricao || '—'}</span>
                </div>
                <div style={{ display:'flex', gap:10, alignItems:'center' }}>
                  <span style={{ fontSize:18, fontWeight:700, color:'var(--accent)' }}>{fmt(s.valor)}</span>
                  <span className={s.ativo ? 'badge badge--success' : 'badge badge--danger'}>
                    {s.ativo ? 'Ativo' : 'Inativo'}
                  </span>
                  <button className="btn btn--secondary" style={{ fontSize:12, padding:'6px 12px' }}
                    onClick={() => iniciarEdicao(s)}>Editar</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
