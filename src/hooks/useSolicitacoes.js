import { useState, useEffect, useCallback } from 'react'
import { api } from '../utils/api.js'

// ÔöÇÔöÇ Hook do tomador ÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇ
export function useSolicitacoesTomador() {
  const [solicitacoes, setSolicitacoes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  async function load() {
    try {
      setLoading(true)
      const data = await api.get('/api/solicitacoes/minhas')
      setSolicitacoes(data.solicitacoes)
    } catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])
  return { solicitacoes, loading, error, reload: load }
}

// ÔöÇÔöÇ Hook do investidor ÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇ
export function useSolicitacoesInvestidor(filtros = {}) {
  const [solicitacoes, setSolicitacoes] = useState([])
  const [total,   setTotal]   = useState(0)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  const load = useCallback(async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams(filtros).toString()
      const data = await api.get(`/api/solicitacoes?${params}`)
      setSolicitacoes(data.solicitacoes)
      setTotal(data.total)
    } catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }, [JSON.stringify(filtros)])

  useEffect(() => { load() }, [load])
  return { solicitacoes, total, loading, error, reload: load }
}

// ÔöÇÔöÇ Pr├®-an├ílise ÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇ
export function usePreAnalise(solicitacaoId) {
  const [dados,   setDados]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  useEffect(() => {
    if (!solicitacaoId) return
    api.get(`/api/solicitacoes/${solicitacaoId}/pre-analise`)
      .then(d => setDados(d.pre_analise))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [solicitacaoId])

  return { dados, loading, error }
}

// ÔöÇÔöÇ An├ílise detalhada ÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇ
export function useAnaliseDetalhada(solicitacaoId, habilitada = false) {
  const [analise, setAnalise] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)
  const [needsPayment, setNeedsPayment] = useState(false)

  async function buscar() {
    setLoading(true); setError(null)
    try {
      const data = await api.get(`/api/solicitacoes/${solicitacaoId}/analise`)
      setAnalise(data.analise)
    } catch (e) {
      if (e.message?.includes('402') || e.message?.includes('PAYMENT_REQUIRED')) {
        setNeedsPayment(true)
      } else {
        setError(e.message)
      }
    } finally { setLoading(false) }
  }

  useEffect(() => { if (habilitada && solicitacaoId) buscar() }, [habilitada, solicitacaoId])

  return { analise, loading, error, needsPayment, buscar }
}
