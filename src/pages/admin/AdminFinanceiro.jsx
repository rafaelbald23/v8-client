import { useState, useEffect } from 'react'
import { api } from '../../utils/api.js'

function fmt(v) { return Number(v||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}) }

export default function AdminFinanceiro() {
  const [dados,   setDados]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [inicio,  setInicio]  = useState(() => {
    const d = new Date(); d.setDate(1); return d.toISOString().slice(0,10)
  })
  const [fim, setFim] = useState(() => new Date().toISOString().slice(0,10))

  async function load() {
    setLoading(true)
    try {
      const d = await api.get(`/api/admin/v8/financeiro?inicio=${inicio}&fim=${fim}`)
      setDados(d)
    } catch { /* silencia */ }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [inicio, fim])

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Livro financeiro</h1>
        <div style={{ display:'flex', gap:10, alignItems:'center' }}>
          <input type="date" className="form-input" style={{ width:140 }} value={inicio} onChange={e => setInicio(e.target.value)} />
          <span style={{ color:'var(--text-muted)' }}>até</span>
          <input type="date" className="form-input" style={{ width:140 }} value={fim} onChange={e => setFim(e.target.value)} />
        </div>
      </div>

      {loading && <p className="text-muted">Carregando...</p>}

      {dados && (
        <>
          {/* KPIs dos 3 fluxos separados */}
          <div className="dash-kpis" style={{ gridTemplateColumns:'repeat(3,1fr)' }}>
            <div className="dash-kpi">
              <div className="dash-kpi__value" style={{ color:'var(--success)' }}>{fmt(dados.resumo.receita_taxas)}</div>
              <div className="dash-kpi__label">Receita de taxas</div>
            </div>
            <div className="dash-kpi">
              <div className="dash-kpi__value" style={{ color:'var(--danger)' }}>{fmt(dados.resumo.desembolsos)}</div>
              <div className="dash-kpi__label">Desembolsos</div>
            </div>
            <div className="dash-kpi">
              <div className="dash-kpi__value" style={{ color:'var(--accent)' }}>{fmt(dados.resumo.recebimentos)}</div>
              <div className="dash-kpi__label">Recebimentos</div>
            </div>
          </div>

          <div className="dash-kpis" style={{ gridTemplateColumns:'repeat(2,1fr)', marginTop:12 }}>
            <div className="dash-kpi">
              <div className="dash-kpi__value" style={{ color:'var(--warning)' }}>{fmt(dados.resumo.custo_analise)}</div>
              <div className="dash-kpi__label">Custo de análise</div>
            </div>
            <div className="dash-kpi">
              <div className="dash-kpi__value" style={{ color: dados.resumo.resultado_liquido >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                {fmt(dados.resumo.resultado_liquido)}
              </div>
              <div className="dash-kpi__label">Resultado líquido</div>
            </div>
          </div>

          {/* Por serviço */}
          {dados.por_servico.length > 0 && (
            <div className="card" style={{ marginTop:16 }}>
              <h2 className="section-title">Receita por serviço</h2>
              <table className="calc-tabela">
                <thead><tr><th style={{textAlign:'left'}}>Serviço</th><th>Cobranças</th><th>Receita</th></tr></thead>
                <tbody>
                  {dados.por_servico.map(s => (
                    <tr key={s.codigo}>
                      <td style={{ textAlign:'left', fontWeight:500 }}>{s.nome}</td>
                      <td>{s.cobranças}</td>
                      <td style={{ color:'var(--success)' }}>{fmt(s.receita)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Custos de análise */}
          {dados.custos_analise.length > 0 && (
            <div className="card" style={{ marginTop:16 }}>
              <h2 className="section-title">Custos de análise por tipo</h2>
              <div className="categoria-grid">
                {dados.custos_analise.map(c => (
                  <div key={c.tipo} className="categoria-item">
                    <span>{c.tipo}</span>
                    <strong style={{ color:'var(--warning)' }}>{fmt(c.total)}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
