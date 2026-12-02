import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../utils/api.js'

const FINALIDADES = [
  { value: 'capital_giro',     label: 'Capital de giro' },
  { value: 'investimento',     label: 'Investimento / expans├úo' },
  { value: 'quitacao_dividas', label: 'Quita├º├úo de d├¡vidas' },
  { value: 'reforma',          label: 'Reforma / constru├º├úo' },
  { value: 'veiculo',          label: 'Ve├¡culo' },
  { value: 'outros',           label: 'Outros' },
]

function fmt(v) {
  return Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function calcParcela(pv, taxa, n) {
  if (!pv || !taxa || !n) return 0
  if (taxa === 0) return pv / n
  return (pv * taxa * Math.pow(1 + taxa, n)) / (Math.pow(1 + taxa, n) - 1)
}

export default function Solicitacao() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    valor_solicitado: '',
    prazo_meses: 12,
    finalidade: '',
  })
  const [saving,  setSaving]  = useState(false)
  const [error,   setError]   = useState('')
  const [success, setSuccess] = useState(false)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const valor    = parseFloat(form.valor_solicitado.replace(/\./g, '').replace(',', '.')) || 0
  const taxa     = 0.035 // taxa estimada 3,5% a.m.
  const parcela  = calcParcela(valor, taxa, form.prazo_meses)
  const totalPago = parcela * form.prazo_meses

  async function handleSubmit(e) {
    e.preventDefault()
    if (valor <= 0) return setError('Informe o valor desejado')
    if (!form.finalidade) return setError('Selecione a finalidade')
    setError(''); setSaving(true)
    try {
      await api.post('/api/solicitacoes', {
        valor_solicitado: valor,
        prazo_meses:      Number(form.prazo_meses),
        finalidade:       form.finalidade,
      })
      setSuccess(true)
    } catch (e) { setError(e.message) }
    finally { setSaving(false) }
  }

  if (success) return (
    <div className="page">
      <div className="card" style={{ textAlign: 'center', padding: 48 }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>Ô£à</div>
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Solicita├º├úo enviada!</h2>
        <p className="text-muted" style={{ marginBottom: 24 }}>
          Sua solicita├º├úo est├í em an├ílise. Voc├¬ ser├í notificado quando houver uma resposta.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button className="btn btn--secondary" onClick={() => setSuccess(false)}>Nova solicita├º├úo</button>
          <button className="btn btn--primary" onClick={() => navigate('/tomador')}>Voltar ao in├¡cio</button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Nova solicita├º├úo de cr├®dito</h1>
        <p className="page-subtitle">Preencha os dados e aguarde a an├ílise</p>
      </div>

      <div className="sol-layout">
        {/* Formul├írio */}
        <form onSubmit={handleSubmit}>
          <div className="card">
            <h2 className="section-title">Dados da solicita├º├úo</h2>
            <div className="form-grid">
              <label className="form-label form-label--full">
                Valor desejado (R$) *
                <input className="form-input" type="text"
                  value={form.valor_solicitado}
                  onChange={e => set('valor_solicitado', e.target.value)}
                  placeholder="10.000,00" />
              </label>

              <label className="form-label form-label--full">
                Prazo: <strong>{form.prazo_meses} meses</strong>
                <input type="range" min={1} max={60} step={1}
                  value={form.prazo_meses}
                  onChange={e => set('prazo_meses', Number(e.target.value))}
                  style={{ width: '100%', marginTop: 8, accentColor: 'var(--accent)' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                  <span>1x</span><span>12x</span><span>24x</span><span>36x</span><span>60x</span>
                </div>
              </label>

              <label className="form-label form-label--full">
                Finalidade do cr├®dito *
                <select className="form-input" value={form.finalidade}
                  onChange={e => set('finalidade', e.target.value)}>
                  <option value="">Selecione...</option>
                  {FINALIDADES.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
                </select>
              </label>
            </div>

            {error && <div className="form-error">{error}</div>}

            <div className="form-actions">
              <button type="submit" className="btn btn--primary" disabled={saving || valor <= 0}>
                {saving ? 'Enviando...' : 'Enviar solicita├º├úo'}
              </button>
            </div>
          </div>
        </form>

        {/* Simula├º├úo */}
        {valor > 0 && (
          <div className="card sol-simulacao">
            <h2 className="section-title">Simula├º├úo estimada</h2>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 16 }}>
              Taxa de refer├¬ncia: 3,5% a.m. (valor final definido pelo investidor)
            </p>
            <div className="sol-sim-item">
              <span>Valor solicitado</span>
              <strong>{fmt(valor)}</strong>
            </div>
            <div className="sol-sim-item">
              <span>Prazo</span>
              <strong>{form.prazo_meses} meses</strong>
            </div>
            <div className="sol-sim-item sol-sim-item--destaque">
              <span>Parcela estimada</span>
              <strong style={{ color: 'var(--accent)', fontSize: 20 }}>{fmt(parcela)}</strong>
            </div>
            <div className="sol-sim-item">
              <span>Total estimado</span>
              <strong>{fmt(totalPago)}</strong>
            </div>
            <div className="sol-sim-item">
              <span>Juros estimados</span>
              <strong style={{ color: 'var(--success)' }}>{fmt(totalPago - valor)}</strong>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
