import { useEffect, useState } from 'react'
import Header from '../components/Header'
import CarroCard from '../components/CarroCard'
import api, { mensagemDeErro } from '../services/api'

export default function Home() {
  const [carros, setCarros] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  useEffect(() => {
    api.get('/carros')
      .then((resposta) => setCarros(resposta.data))
      .catch((error) => setErro(mensagemDeErro(error)))
      .finally(() => setCarregando(false))
  }, [])

  return (
    <>
      <Header />
      <main className="container">
        <h1 className="titulo-pagina">Leilões de carros</h1>

        {carregando && <p>Carregando...</p>}
        {erro && <div className="alerta-erro">{erro}</div>}

        {!carregando && !erro && carros.length === 0 && (
          <p className="texto-cinza">Nenhum carro em leilão no momento.</p>
        )}

        <div className="grade-carros">
          {carros.map((carro) => (
            <CarroCard key={carro.id} carro={carro} />
          ))}
        </div>
      </main>
    </>
  )
}