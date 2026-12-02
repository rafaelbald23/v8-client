import { useState, useEffect, useRef, useCallback } from 'react'
import { api } from '../utils/api.js'

export function usePagamentoTaxa() {
  const [status,  setStatus]  = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)
  const pollRef = useRef(null)

  const load = useCallback(async () => {
    try {
      setLoading(true)
      const data = await api.get('/api/pagamento/taxa')
      setStatus(data)
      if (data.order?.status === 'pendente') iniciarPolling(data.order.id)
    } catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }, [])

  function iniciarPolling(orderId) {
    if (pollRef.current) return
    pollRef.current = setInterval(async () => {
      try {
        const data = await api.get(`/api/pagamento/${orderId}/status`)
        if (data.order.status === 'pago') {
          setStatus(prev => ({ ...prev, order: data.order, pago: true }))
          clearInterval(pollRef.current)
          pollRef.current = null
        }
      } catch { /* silencia */ }
    }, 5000)
  }

  useEffect(() => {
    load()
    return () => { if (pollRef.current) clearInterval(pollRef.current) }
  }, [load])

  async function gerarCobranca() {
    const data = await api.post('/api/pagamento/taxa')
    setStatus(prev => ({ ...prev, order: data.order }))
    if (data.order.status === 'pendente') iniciarPolling(data.order.id)
    return data.order
  }

  async function simularPagamento(orderId) {
    await api.post(`/api/pagamento/${orderId}/simular`)
    await load()
  }

  return { status, loading, error, gerarCobranca, simularPagamento, reload: load }
}

// ── Hook para cobrança de análise detalhada (investidor) ──────
export function usePagamentoAnalise(solicitacaoId) {
  const [order,   setOrder]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)
  const [pago,    setPago]    = useState(false)
  const pollRef = useRef(null)

  async function gerarCobranca() {
    setError(null); setLoading(true)
    try {
      const data = await api.post(`/api/pagamento/analise/${solicitacaoId}`)
      setOrder(data.order)
      if (data.ja_pago) { setPago(true); return data.order }
      if (data.order.status === 'pendente') iniciarPolling(data.order.id)
      return data.order
    } catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }

  function iniciarPolling(orderId) {
    if (pollRef.current) return
    pollRef.current = setInterval(async () => {
      try {
        const data = await api.get(`/api/pagamento/${orderId}/status`)
        if (data.order.status === 'pago') {
          setOrder(data.order); setPago(true)
          clearInterval(pollRef.current); pollRef.current = null
        }
      } catch { /* silencia */ }
    }, 5000)
  }

  useEffect(() => () => { if (pollRef.current) clearInterval(pollRef.current) }, [])

  return { order, loading, error, pago, gerarCobranca }
}
