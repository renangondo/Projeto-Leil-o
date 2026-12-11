import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Header from '../components/Header'
import api, { mensagemDeErro } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { formatarData, formatarMoeda } from '../utils/formatar'
import Contagem from '../components/Contagem'

export default function CarroDetalhe() {
  const { id } = useParams() // pega o id da URL: /carros/3 → "3"
  const { usuario } = useAuth()

  const [carro, setCarro] = useState(null)
  const [lances, setLances] = useState([])
  const [erroCarregar, setErroCarregar] = useState('')

  const [valor, setValor] = useState('')
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')
  const [enviando, setEnviando] = useState(false)

  // Busca o carro e os lances ao mesmo tempo
  async function carregarDados() {
    try {
      const [respostaCarro, respostaLances] = await Promise.all([
        api.get(`/carros/${id}`),
        api.get(`/carros/${id}/lances`),
      ])
      setCarro(respostaCarro.data)
      setLances(respostaLances.data)
    } catch (error) {
      setErroCarregar(mensagemDeErro(error))
    }
  }

  useEffect(() => {
    carregarDados()
  }, [id])

  async function handleLance(e) {
    e.preventDefault()
    setErro('')
    setSucesso('')
    setEnviando(true)

    try {
      await api.post(`/carros/${id}/lances`, {
        valor: Number(valor),
      })
      setSucesso('Lance registrado com sucesso!')
      setValor('')
      await carregarDados() // atualiza o valor atual e o histórico
    } catch (error) {
      setErro(mensagemDeErro(error))
    } finally {
      setEnviando(false)
    }
  }

  // Tela de erro (ex: carro não encontrado)
  if (erroCarregar) {
    return (
      <>
        <Header />
        <main className="container">
          <div className="alerta-erro">{erroCarregar}</div>
          <Link to="/" className="voltar">← Voltar para os leilões</Link>
        </main>
      </>
    )
  }

  // Enquanto os dados não chegam
  if (!carro) {
    return (
      <>
        <Header />
        <main className="container"><p>Carregando...</p></main>
      </>
    )
  }

  const valorAtual = carro.maiorLance ?? carro.lanceInicial
  const ehDono = usuario && carro.vendedorId === usuario.id
  const dicaLance = carro.maiorLance
    ? `Seu lance deve ser maior que ${formatarMoeda(carro.maiorLance)}`
    : `Lance mínimo: ${formatarMoeda(carro.lanceInicial)}`

  return (
    <>
      <Header />
      <main className="container">
        <Link to="/" className="voltar">← Voltar para os leilões</Link>

        <div className="detalhe">
          <div className="detalhe-imagem">
            {carro.fotoUrl ? (
              <img src={carro.fotoUrl} alt={`${carro.marca} ${carro.modelo}`} />
            ) : (
              <span className="sem-foto">🚗</span>
            )}
          </div>

          <div className="detalhe-info">
            <span className={`selo-inline ${carro.encerrado ? 'selo-encerrado' : 'selo-aberto'}`}>
              {carro.encerrado ? 'Encerrado' : 'Aberto'}
            </span>

            <h1>{carro.marca} {carro.modelo}</h1>
            <p className="texto-cinza">Ano {carro.ano}</p>

            {carro.vendedorNome && (
              <p className="texto-cinza">Anunciado por <strong>{carro.vendedorNome}</strong></p>
            )}

            {carro.descricao && <p className="descricao">{carro.descricao}</p>}

            <div className="caixa-lance">
              <p className="rotulo">{carro.maiorLance ? 'Lance atual' : 'Lance inicial'}</p>
              <p className="valor-destaque">{formatarMoeda(valorAtual)}</p>
              {carro.usuarioMaiorLance && (
                <p>Maior lance de <strong>{carro.usuarioMaiorLance}</strong></p>
              )}
              {!carro.encerrado && (
                <p className="linha-contagem">
                  Termina em: <Contagem data={carro.dataEncerramento} onEncerrar={carregarDados} />
                </p>
              )}
              <p className="texto-cinza pequeno">
                {carro.totalLances} lance(s) · {carro.encerrado ? 'Encerrado em' : 'Termina em'}{' '}
                {formatarData(carro.dataEncerramento)}
              </p>
            </div>

            {carro.encerrado ? (
              <div className="alerta-info">
                Este leilão foi encerrado.{' '}
                {carro.usuarioMaiorLance
                  ? `Vencedor: ${carro.usuarioMaiorLance} 🏆`
                  : 'Nenhum lance foi dado.'}
              </div>
            ) : ehDono ? (
              <div className="alerta-info">
                Este é o seu anúncio, por isso você não pode dar lances nele.{' '}
                {carro.totalLances === 0 && <Link to={`/carros/${carro.id}/editar`}>Editar anúncio</Link>}
              </div>
            ) : (
              <form className="form-lance" onSubmit={handleLance}>
                {erro && <div className="alerta-erro">{erro}</div>}
                {sucesso && <div className="alerta-sucesso">{sucesso}</div>}

                <label>
                  Seu lance (R$)
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={valor}
                    onChange={(e) => setValor(e.target.value)}
                    placeholder="Ex: 35000"
                    required
                  />
                </label>
                <p className="texto-cinza pequeno">{dicaLance}</p>

                <button className="btn btn-primario" disabled={enviando}>
                  {enviando ? 'Enviando...' : 'Dar lance'}
                </button>
              </form>
            )}
          </div>
        </div>

        <section className="historico">
          <h2>Histórico de lances</h2>

          {lances.length === 0 ? (
            <p className="texto-cinza">Nenhum lance ainda. Seja o primeiro!</p>
          ) : (
            <table className="tabela">
              <thead>
                <tr>
                  <th>Participante</th>
                  <th>Valor</th>
                  <th>Data</th>
                </tr>
              </thead>
              <tbody>
                {lances.map((lance, indice) => (
                  <tr key={lance.id} className={indice === 0 ? 'linha-destaque' : ''}>
                    <td>{lance.nomeUsuario} {indice === 0 && '🏆'}</td>
                    <td>{formatarMoeda(lance.valor)}</td>
                    <td>{formatarData(lance.dataHora)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </main>
    </>
  )
}