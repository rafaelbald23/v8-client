// ÔöÇÔöÇ F├│rmulas financeiras ÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇÔöÇ

/**
 * Calcula a parcela pelo sistema Price (amortiza├º├úo constante)
 * @param {number} pv   ÔÇö valor presente (principal)
 * @param {number} taxa ÔÇö taxa de juros mensal (ex: 0.035 = 3,5%)
 * @param {number} n    ÔÇö n├║mero de parcelas
 */
export function calcParcela(pv, taxa, n) {
  if (taxa === 0) return pv / n
  return (pv * taxa * Math.pow(1 + taxa, n)) / (Math.pow(1 + taxa, n) - 1)
}

/**
 * Gera a tabela Price completa
 */
export function tabelaPrice(pv, taxa, n) {
  const parcela = calcParcela(pv, taxa, n)
  const rows = []
  let saldo = pv

  for (let i = 1; i <= n; i++) {
    const juros      = saldo * taxa
    const amortizacao = parcela - juros
    saldo -= amortizacao
    rows.push({
      numero:       i,
      parcela:      parcela,
      juros:        juros,
      amortizacao:  amortizacao,
      saldo:        Math.max(0, saldo),
    })
  }
  return rows
}

/**
 * Converte taxa anual para mensal
 */
export function taxaAnualParaMensal(taxaAnual) {
  return Math.pow(1 + taxaAnual, 1 / 12) - 1
}

/**
 * CET ÔÇö Custo Efetivo Total aproximado (sem IOF e tarifas, simplificado)
 */
export function calcCET(pv, parcela, n) {
  // Busca por Newton-Raphson
  let taxa = 0.03
  for (let i = 0; i < 100; i++) {
    const f  = pv - parcela * (1 - Math.pow(1 + taxa, -n)) / taxa
    const df = parcela * (
      (n * Math.pow(1 + taxa, -(n + 1))) / taxa -
      (1 - Math.pow(1 + taxa, -n)) / (taxa * taxa)
    )
    const novatxa = taxa - f / df
    if (Math.abs(novatxa - taxa) < 1e-9) break
    taxa = novatxa
  }
  return taxa
}

export function fmt(v) {
  return Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export function fmtPct(v) {
  return (v * 100).toFixed(2) + '%'
}
