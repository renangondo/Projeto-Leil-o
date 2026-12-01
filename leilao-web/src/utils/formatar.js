// 35000 → "R$ 35.000,00"
export function formatarMoeda(valor) {
  return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

// "2026-12-10T20:00:00" → "10/12/2026, 20:00"
export function formatarData(data) {
  return new Date(data).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
}