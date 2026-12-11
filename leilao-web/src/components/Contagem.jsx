import { useEffect, useState } from 'react'

// Quantos milissegundos faltam até a data
function calcularRestante(data) {
  return new Date(data).getTime() - Date.now()
}

// 200000000 ms → "2d 07h 33m" | 5000000 ms → "01:23:20"
function formatarTempo(ms) {
  const totalSegundos = Math.floor(ms / 1000)
  const dias = Math.floor(totalSegundos / 86400)
  const horas = Math.floor((totalSegundos % 86400) / 3600)
  const minutos = Math.floor((totalSegundos % 3600) / 60)
  const segundos = totalSegundos % 60

  const doisDigitos = (n) => String(n).padStart(2, '0')

  if (dias > 0) {
    return `${dias}d ${doisDigitos(horas)}h ${doisDigitos(minutos)}m`
  }
  return `${doisDigitos(horas)}:${doisDigitos(minutos)}:${doisDigitos(segundos)}`
}

export default function Contagem({ data, onEncerrar }) {
  const [restante, setRestante] = useState(() => calcularRestante(data))

  useEffect(() => {
    // Se já acabou, nem liga o relógio
    if (calcularRestante(data) <= 0) return

    const relogio = setInterval(() => {
      const novoRestante = calcularRestante(data)
      setRestante(novoRestante)

      if (novoRestante <= 0) {
        clearInterval(relogio)
        onEncerrar?.() // avisa quem usa o componente (se ele quiser saber)
      }
    }, 1000)

    // "Limpeza": quando o componente sai da tela, desliga o relógio
    return () => clearInterval(relogio)
  }, [data])

  if (restante <= 0) {
    return <span className="contagem encerrada">Encerrado</span>
  }

  const urgente = restante < 60 * 60 * 1000 // menos de 1 hora

  return (
    <span className={`contagem ${urgente ? 'urgente' : ''}`}>
      ⏱ {formatarTempo(restante)}
    </span>
  )
}