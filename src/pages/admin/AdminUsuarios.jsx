import { useState, useEffect } from 'react'
import { api } from '../../utils/api.js'

function fmtDate(d) { if(!d) return '—'; return new Date(d).toLocaleDateString('pt-BR') }

const STATUS_CFG = {
  ativo:    { cls:'badge badge--success', label:'Ativo'    },
  pendente: { cls:'badge badge--warning', label:'Pendente' },
  suspenso: { cls:'badge badge--danger',  label:'Suspenso' },
  bloqueado:{ cls:'badge badge--danger',  label:'Bloqueado'},
}

export default function AdminUsuarios() {
  const [usuarios, setUsuarios] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [filtro,   setFiltro]   = useState({ role:'', status:'' })
  const [salvando, setSalvando] = useState(null)

  async function load() {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filtro.role)   params.append('role',   filtro.role)
      if (filtro.status) params.append('status', filtro.status)
      const d = await api.get(`/api/admin/v8/usuarios?${params}`)
      setUsuarios(d.usuarios)
    } catch { /* silencia */ }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [filtro])

  async function handleStatus(id, status, ativo) {
    setSalvando(id)
    try {
      await api.patch(`/api/admin/users/${id}/status`, { status, ativo })
      await load()
    } catch { /* silencia */ }
    finally { setSalvando(null) }
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Gestao de usuarios</h1>
        <div style={{ display:'flex', gap:8 }}>
          <select className="form-input" style={{ width:140 }} value={filtro.role}
            onChange={e => setFiltro(f => ({...f, role: e.target.value}))}>
            <option value="">Todos os perfis</option>
            <option value="tomador">Tomador</option>
            <option value="investidor">Investidor</option>
            <option value="admin">Admin</option>
          </select>
          <select className="form-input" style={{ width:140 }} value={filtro.status}
            onChange={e => setFiltro(f => ({...f, status: e.target.value}))}>
            <option value="">Todos os status</option>
            <option value="ativo">Ativo</option>
            <option value="pendente">Pendente</option>
            <option value="suspenso">Suspenso</option>
            <option value="bloqueado">Bloqueado</option>
          </select>
        </div>
      </div>

      {loading && <p className="text-muted">Carregando...</p>}

      <div className="card" style={{ marginTop:16, padding:0, overflow:'hidden' }}>
        <table className="calc-tabela">
          <thead>
            <tr>
              <th style={{ textAlign:'left' }}>Nome</th>
              <th style={{ textAlign:'left' }}>Email</th>
              <th>Perfil</th>
              <th>Status</th>
              <th>Cadastro</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map(u => {
              const st = STATUS_CFG[u.status] || { cls:'badge badge--info', label: u.status }
              return (
                <tr key={u.id}>
                  <td style={{ textAlign:'left', fontWeight:500 }}>{u.name}</td>
                  <td style={{ textAlign:'left', fontSize:12, color:'var(--text-muted)' }}>{u.email}</td>
                  <td><span className="badge badge--info">{u.role}</span></td>
                  <td><span className={st.cls}>{st.label}</span></td>
                  <td style={{ fontSize:12 }}>{fmtDate(u.criado_em)}</td>
                  <td>
                    {u.status !== 'ativo' && (
                      <button className="btn btn--secondary" style={{ fontSize:11, padding:'4px 8px' }}
                        disabled={salvando===u.id}
                        onClick={() => handleStatus(u.id, 'ativo', true)}>
                        Ativar
                      </button>
                    )}
                    {u.status === 'ativo' && (
                      <button className="btn" style={{ fontSize:11, padding:'4px 8px', background:'rgba(239,68,68,0.1)', color:'var(--danger)' }}
                        disabled={salvando===u.id}
                        onClick={() => handleStatus(u.id, 'suspenso', false)}>
                        Suspender
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {!loading && usuarios.length === 0 && (
          <p className="text-muted" style={{ textAlign:'center', padding:24 }}>Nenhum usuario encontrado.</p>
        )}
      </div>
    </div>
  )
}
