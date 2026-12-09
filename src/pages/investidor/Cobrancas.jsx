import { useState, useEffect } from 'react'
import { api } from '../../utils/api.js'

function fmt(v) { return Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}) }
function fmtDate(d) { if(!d) return 'ÔÇö'; return new Date(d).toLocaleDateString('pt-BR') }

function ParcRow({ p, onPagar }) {
  const [saving, setSaving] = useState(false)

  async function handlePagar() {
    setSaving(true)
    try { await onPagar(p.id) } finally { setSaving(false) }
  }

  return (
    <div className="cobr-row">
      <div className="cobr-row__info">
        <span className="cobr-row__nome">{p.tomador_nome}</span>
        <span className="cobr-row__sub">
          Parcela {p.numero} ┬À vence {fmtDate(p.vencimento)}
          {p.dias_atraso > 0 && <span style={{ color:'var(--danger)', marginLeft:6 }}>{p.dias_atraso}d de atraso</span>}
        </span>
        {p.telefone && <span className="cobr-row__contato">­ƒô× {p.telefone}{p.whatsapp && ` ┬À ­ƒÆ¼ ${p.whatsapp}`}</span>}
      </div>
      <div className="cobr-row__right">
        <span className="cobr-row__valor">{fmt(p.valor)}</span>
        <button className="btn btn--primary" style={{ fontSize:12, padding:'6px 12px' }}
          onClick={handlePagar} disabled={saving}>
          {saving ? '...' : 'Dar baixa'}
        </button>
      </div>
    </div>
  )
}

export default function Cobrancas() {
  const [dados,   setDados]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [aba,     setAba]     = useState('hoje')

  async function load() {
    setLoading(true)
    try {
      const d = await api.get('/api/cobrancas/painel')
      setDados(d)
    } catch { /* silencia */ }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  async function handlePagar(parcelaId) {
    await api.post(`/api/cobrancas/parcelas/${parcelaId}/pagar`, {})
    await load()
  }

  const abas = [
    { k:'hoje',    label:`Vence hoje (${dados?.vence_hoje?.length||0})` },
    { k:'amanha',  label:`Vence amanh├ú (${dados?.vence_amanha?.length||0})` },
    { k:'vencidas',label:`Vencidas (${dados?.vencidas?.length||0})` },
  ]

  const lista = { hoje: dados?.vence_hoje, amanha: dados?.vence_amanha, vencidas: dados?.vencidas }[aba] || []

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Cobran├ºas</h1>
        <p className="page-subtitle">Acompanhe vencimentos e d├¬ baixa nas parcelas</p>
      </div>

      {/* KPIs */}
      {dados && (
        <div className="dash-kpis" style={{ gridTemplateColumns:'repeat(3,1fr)', marginBottom:0 }}>
          <div className="dash-kpi">
            <div className="dash-kpi__value" style={{ color:'var(--warning)' }}>{fmt(dados.resumo.total_hoje)}</div>
            <div className="dash-kpi__label">Vence hoje</div>
          </div>
          <div className="dash-kpi">
            <div className="dash-kpi__value">{fmt(dados.resumo.total_amanha)}</div>
            <div className="dash-kpi__label">Vence amanh├ú</div>
          </div>
          <div className="dash-kpi">
            <div className="dash-kpi__value" style={{ color:'var(--danger)' }}>{fmt(dados.resumo.total_vencido)}</div>
            <div className="dash-kpi__label">Total vencido</div>
          </div>
        </div>
      )}

      {/* Abas */}
      <div className="card" style={{ marginTop:16 }}>
        <div className="central-tabs" style={{ margin:'-28px -28px 20px', borderRadius:'var(--radius) var(--radius) 0 0' }}>
          {abas.map(a => (
            <button key={a.k} className={`central-tab${aba===a.k?' central-tab--active':''}`}
              onClick={() => setAba(a.k)}>{a.label}</button>
          ))}
        </div>

        {loading && <p className="text-muted">Carregando...</p>}

        {!loading && lista.length === 0 && (
          <p className="text-muted" style={{ textAlign:'center', padding:'24px 0' }}>Nenhuma cobran├ºa nesta categoria.</p>
        )}

        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
          {lista.map(p => <ParcRow key={p.id} p={p} onPagar={handlePagar} />)}
        </div>
      </div>
    </div>
  )
}
