import { useState, useMemo } from 'react'
import { calcParcela, tabelaPrice, calcCET, fmt, fmtPct } from '../../utils/financeiro.js'

const PRESETS_PRAZO = [6, 12, 18, 24, 36, 48, 60]

export default function Calculadora() {
  const [valor,    setValor]    = useState('10000')
  const [taxa,     setTaxa]     = useState('3.5')
  const [prazo,    setPrazo]    = useState(12)
  const [verTabela, setVerTabela] = useState(false)

  const resultado = useMemo(() => {
    const pv  = parseFloat(valor.replace(/\./g, '').replace(',', '.')) || 0
    const tm  = parseFloat(taxa.replace(',', '.')) / 100 || 0
    const n   = Number(prazo)

    if (pv <= 0 || tm <= 0 || n <= 0) return null

    const parcela    = calcParcela(pv, tm, n)
    const totalPago  = parcela * n
    const totalJuros = totalPago - pv
    const cet        = calcCET(pv, parcela, n)
    const tabela     = tabelaPrice(pv, tm, n)

    return { pv, tm, n, parcela, totalPago, totalJuros, cet, tabela }
  }, [valor, taxa, prazo])

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Calculadora de empr├®stimo</h1>
        <p className="page-subtitle">Simule valores, prazos e taxas antes de investir</p>
      </div>

      <div className="calc-layout">
        {/* Inputs */}
        <div className="card calc-inputs">
          <h2 className="section-title">Par├ómetros</h2>

          <label className="form-label">
            Valor do empr├®stimo (R$)
            <input
              className="form-input"
              type="text"
              value={valor}
              onChange={e => setValor(e.target.value)}
              placeholder="10.000,00"
            />
          </label>

          <label className="form-label" style={{ marginTop: 16 }}>
            Taxa de juros mensal (%)
            <input
              className="form-input"
              type="text"
              value={taxa}
              onChange={e => setTaxa(e.target.value)}
              placeholder="3,50"
            />
          </label>

          <label className="form-label" style={{ marginTop: 16 }}>
            Prazo (meses): <strong>{prazo}x</strong>
          </label>
          <input
            type="range"
            min={1} max={60} step={1}
            value={prazo}
            onChange={e => setPrazo(Number(e.target.value))}
            style={{ width: '100%', marginTop: 8, accentColor: 'var(--accent)' }}
          />
          <div className="calc-presets">
            {PRESETS_PRAZO.map(p => (
              <button
                key={p}
                className={`calc-preset ${prazo === p ? 'calc-preset--active' : ''}`}
                onClick={() => setPrazo(p)}
              >
                {p}x
              </button>
            ))}
          </div>
        </div>

        {/* Resultado */}
        <div className="calc-resultado">
          {!resultado ? (
            <div className="card" style={{ textAlign: 'center', padding: 40 }}>
              <p className="text-muted">Preencha os campos para ver a simula├º├úo</p>
            </div>
          ) : (
            <>
              {/* KPI principal */}
              <div className="card calc-kpi-main">
                <div className="calc-kpi-main__label">Parcela mensal</div>
                <div className="calc-kpi-main__value">{fmt(resultado.parcela)}</div>
                <div className="calc-kpi-main__sub">
                  {resultado.n}x de {fmt(resultado.parcela)}
                </div>
              </div>

              {/* KPIs secund├írios */}
              <div className="calc-kpis-grid">
                <div className="card calc-kpi-mini">
                  <div className="calc-kpi-mini__label">Total a receber</div>
                  <div className="calc-kpi-mini__value">{fmt(resultado.totalPago)}</div>
                </div>
                <div className="card calc-kpi-mini">
                  <div className="calc-kpi-mini__label">Total de juros</div>
                  <div className="calc-kpi-mini__value" style={{ color: 'var(--success)' }}>
                    {fmt(resultado.totalJuros)}
                  </div>
                </div>
                <div className="card calc-kpi-mini">
                  <div className="calc-kpi-mini__label">Taxa mensal</div>
                  <div className="calc-kpi-mini__value">{fmtPct(resultado.tm)}</div>
                </div>
                <div className="card calc-kpi-mini">
                  <div className="calc-kpi-mini__label">CET mensal</div>
                  <div className="calc-kpi-mini__value">{fmtPct(resultado.cet)}</div>
                </div>
              </div>

              {/* Barra visual de composi├º├úo */}
              <div className="card">
                <h3 className="section-title" style={{ fontSize: 14, marginBottom: 12 }}>
                  Composi├º├úo do total
                </h3>
                <div className="calc-barra">
                  <div
                    className="calc-barra__principal"
                    style={{ width: `${(resultado.pv / resultado.totalPago) * 100}%` }}
                    title={`Principal: ${fmt(resultado.pv)}`}
                  />
                  <div
                    className="calc-barra__juros"
                    style={{ width: `${(resultado.totalJuros / resultado.totalPago) * 100}%` }}
                    title={`Juros: ${fmt(resultado.totalJuros)}`}
                  />
                </div>
                <div className="calc-barra-legend">
                  <span><span className="calc-dot calc-dot--principal" /> Principal: {fmt(resultado.pv)}</span>
                  <span><span className="calc-dot calc-dot--juros" /> Juros: {fmt(resultado.totalJuros)}</span>
                </div>
              </div>

              {/* Tabela Price */}
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <h3 className="section-title" style={{ fontSize: 14, margin: 0 }}>Tabela Price</h3>
                  <button
                    className="btn btn--secondary"
                    style={{ fontSize: 12, padding: '4px 12px' }}
                    onClick={() => setVerTabela(v => !v)}
                  >
                    {verTabela ? 'Ocultar' : 'Ver tabela'}
                  </button>
                </div>

                {verTabela && (
                  <div className="calc-tabela-wrap">
                    <table className="calc-tabela">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Parcela</th>
                          <th>Juros</th>
                          <th>Amortiza├º├úo</th>
                          <th>Saldo</th>
                        </tr>
                      </thead>
                      <tbody>
                        {resultado.tabela.map(row => (
                          <tr key={row.numero}>
                            <td>{row.numero}</td>
                            <td>{fmt(row.parcela)}</td>
                            <td style={{ color: 'var(--success)' }}>{fmt(row.juros)}</td>
                            <td>{fmt(row.amortizacao)}</td>
                            <td>{fmt(row.saldo)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
