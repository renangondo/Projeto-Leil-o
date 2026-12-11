import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../components/Header'
import api, { mensagemDeErro } from '../services/api'
import { formatarData, formatarMoeda } from '../utils/formatar'

export default function MeusAnuncios() {
  const [carros, setCarros] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  useEffect(() => {
    api.get('/carros/meus')
      .then((resposta) => setCarros(resposta.data))
      .catch((error) => setErro(mensagemDeErro(error)))
      .finally(() => setCarregando(false))
  }, [])

  async function handleExcluir(carro) {
    const confirmou = window.confirm(`Excluir o anúncio "${carro.marca} ${carro.modelo}"?`)
    if (!confirmou) return

    setErro('')
    try {
      await api.delete(`/carros/${carro.id}`)
      // Remove da lista sem precisar buscar tudo de novo
      setCarros(carros.filter((c) => c.id !== carro.id))
    } catch (error) {
      setErro(mensagemDeErro(error))
    }
  }

  return (
    <>
      <Header />
      <main className="container">
        <div className="cabecalho-pagina">
          <h1>Meus anúncios</h1>
          <Link to="/carros/novo" className="btn btn-primario">+ Novo anúncio</Link>
        </div>

        {erro && <div className="alerta-erro">{erro}</div>}
        {carregando && <p>Carregando...</p>}

        {!carregando && carros.length === 0 && (
          <p className="texto-cinza">Você ainda não anunciou nenhum carro.</p>
        )}

        {carros.length > 0 && (
          <table className="tabela">
            <thead>
              <tr>
                <th>Carro</th>
                <th>Lance atual</th>
                <th>Lances</th>
                <th>Encerramento</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {carros.map((carro) => {
                const podeAlterar = carro.totalLances === 0

                return (
                  <tr key={carro.id}>
                    <td><strong>{carro.marca} {carro.modelo}</strong> ({carro.ano})</td>
                    <td>{formatarMoeda(carro.maiorLance ?? carro.lanceInicial)}</td>
                    <td>{carro.totalLances}</td>
                    <td>{formatarData(carro.dataEncerramento)}</td>
                    <td>
                      <span className={`selo-inline ${carro.encerrado ? 'selo-encerrado' : 'selo-aberto'}`}>
                        {carro.encerrado ? 'Encerrado' : 'Aberto'}
                      </span>
                    </td>
                    <td>
                      <div className="acoes">
                        <Link to={`/carros/${carro.id}`}>Ver</Link>
                        {podeAlterar ? (
                          <>
                            <Link to={`/carros/${carro.id}/editar`}>Editar</Link>
                            <button className="link-perigo" onClick={() => handleExcluir(carro)}>Excluir</button>
                          </>
                        ) : (
                          <span className="texto-cinza pequeno" title="Anúncios com lances não podem ser alterados">
                            Com lances
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </main>
    </>
  )
}