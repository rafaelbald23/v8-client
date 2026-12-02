import { useState } from 'react'
import { api } from '../utils/api.js'

export function useAnalise() {
  const [analise, setAnalise] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)

  async function processar(solicitacaoId, transacoes = []) {
    setLoading(true); setError(null)
    try {
      const data = await api.post(`/api/analise/${solicitacaoId}`, { transacoes_manuais: transacoes })
      setAnalise(data.analise)
      return data.analise
    } catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }

  return { analise, loading, error, processar }
}
