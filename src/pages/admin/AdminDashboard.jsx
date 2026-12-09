import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext.jsx'
import { api } from '../../utils/api.js'

function fmt(v) { return Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}) }

export default function AdminDashboard() {
  const { user } = useAuth()
  const [rel,     setRel]     = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/admin/v8/relatorios')
      .then(d => setRel(d))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const totalUsers      = rel?.usuarios.reduce((s, u) => s + Number(u.total), 0) || 0
  const totalContratos  = rel?.contratos.reduce((s, c) => s + Number(c.total), 0) || 0
  const volumeTotal     = rel?.contratos.reduce((s, c) => s + Number(c.volume||0), 0) || 0
  const totalSolicit    = rel?.solicitacoes.reduce((s, s2) => s + Number(s2.total), 0) || 0

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Painel Admin</h1>
        <p className="page-subtitle">V8 Exclusive — visão geral da plataforma</p>
      </div>

      {loading && <p className="text-muted">Carregando...</p>}

      {rel && (
        <>
          <div className="dash-kpis" style={{ gridTemplateColumns:'repeat(4,1fr)' }}>
            <div className="dash-kpi">
              <div className="dash-kpi__value">{totalUsers}</div>
              <div className="dash-kpi__label">Usuários cadastrados</div>
            </div>
            <div className="dash-kpi">
              <div className="dash-kpi__value">{totalSolicit}</div>
              <div className="dash-kpi__label">Solicitações</div>
            </div>
            <div className="dash-kpi">
              <div className="dash-kpi__value">{totalContratos}</div>
              <div className="dash-kpi__label">Contratos</div>
            </div>
            <div className="dash-kpi">
              <div className="dash-kpi__value" style={{ color:'var(--accent)' }}>{fmt(volumeTotal)}</div>
              <div className="dash-kpi__label">Volume total emprestado</div>
            </div>
          </div>

          {/* Usuários por role */}
          <div className="dash-kpis" style={{ gridTemplateColumns:'repeat(3,1fr)', marginTop:12 }}>
            {rel.usuarios.map(u => (
              <div key={u.role} className="dash-kpi">
                <div className="dash-kpi__value">{u.total}</div>
                <div className="dash-kpi__label">{u.role}s</div>
                <div style={{ fontSize:11, color:'var(--text-muted)', marginTop:2 }}>{u.ativos} ativos</div>
              </div>
            ))}
          </div>

          {/* Menu rápido */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:12, marginTop:16 }}>
            {[
              { to:'/admin/usuarios',   label:'Gestão de usuários',    sub:'Tomadores e investidores' },
              { to:'/admin/financeiro', label:'Livro financeiro',       sub:'Receitas, custos, resultado' },
              { to:'/admin/servicos',   label:'Catálogo de serviços',   sub:'Taxas parametrizadas' },
              { to:'/admin/automacoes', label:'Automações',             sub:'Disparos de WhatsApp/email' },
              { to:'/admin/relatorios', label:'Relatórios',             sub:'Margens e performance' },
              { to:'/admin/lgpd',       label:'LGPD',                   sub:'Consentimentos e auditoria' },
            ].map(item => (
              <Link key={item.to} to={item.to} style={{ textDecoration:'none' }}>
                <div className="card" style={{ cursor:'pointer', transition:'border-color 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor='var(--accent)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor=''}>
                  <div style={{ fontSize:14, fontWeight:600 }}>{item.label}</div>
                  <div style={{ fontSize:12, color:'var(--text-muted)', marginTop:4 }}>{item.sub}</div>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
