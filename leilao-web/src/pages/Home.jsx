import { useEffect, useState } from 'react'
import Header from '../components/Header'
import CarroCard from '../components/CarroCard'
import api, { mensagemDeErro } from '../services/api'
import { Link } from 'react-router-dom'
import CardSkeleton from '../components/CardSkeleton'

const FILTROS_INICIAIS = {
  busca: '',
  status: '',
  precoMin: '',
  precoMax: '',
  ordenar: 'recentes',
}

const TAMANHO_PAGINA = 6

export default function Home() {
  // O que o usuário está digitando/escolhendo agora
  const [filtros, setFiltros] = useState(FILTROS_INICIAIS)
  // O que de fato foi enviado para a API (com atraso, ver "debounce")
  const [filtrosAplicados, setFiltrosAplicados] = useState(FILTROS_INICIAIS)
  const [pagina, setPagina] = useState(0)

  const [resultado, setResultado] = useState({ itens: [], pagina: 0, totalPaginas: 0, totalItens: 0 })
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  // DEBOUNCE: espera o usuário parar de digitar por 400ms antes de buscar
  useEffect(() => {
    const espera = setTimeout(() => {
      setFiltrosAplicados(filtros)
      setPagina(0) // filtro novo → volta para a primeira página
    }, 400)

    return () => clearTimeout(espera) // digitou de novo? cancela a espera anterior
  }, [filtros])

  // Busca os carros sempre que os filtros aplicados ou a página mudarem
  useEffect(() => {
    let ativo = true
    setCarregando(true)
    setErro('')

    api.get('/carros', {
      params: {
        busca: filtrosAplicados.busca || undefined,
        status: filtrosAplicados.status || undefined,
        precoMin: filtrosAplicados.precoMin || undefined,
        precoMax: filtrosAplicados.precoMax || undefined,
        ordenar: filtrosAplicados.ordenar,
        pagina,
        tamanho: TAMANHO_PAGINA,
      },
    })
      .then((resposta) => { if (ativo) setResultado(resposta.data) })
      .catch((error) => { if (ativo) setErro(mensagemDeErro(error)) })
      .finally(() => { if (ativo) setCarregando(false) })

    // Se o usuário mudar o filtro antes da resposta chegar, ignora a resposta antiga
    return () => { ativo = false }
  }, [filtrosAplicados, pagina])

  function handleFiltro(e) {
    const { name, value } = e.target
    setFiltros({ ...filtros, [name]: value })
  }

  function limparFiltros() {
    setFiltros(FILTROS_INICIAIS)
  }

  const temFiltro = filtros.busca || filtros.status || filtros.precoMin || filtros.precoMax

  return (
    <>
      <Header />
      <main className="container">
        <section className="hero">
          <div>
            <h1>Encontre o carro dos seus sonhos 🚗</h1>
            <p>Dê seus lances, acompanhe a contagem regressiva e garanta o melhor negócio.</p>
          </div>
          <Link to="/carros/novo" className="btn btn-primario">+ Anunciar meu carro</Link>
        </section>

        {/* ---------- Barra de filtros ---------- */}
        <div className="filtros">
          <input
            name="busca"
            className="filtro-busca"
            value={filtros.busca}
            onChange={handleFiltro}
            placeholder="🔍 Buscar por marca ou modelo..."
          />

          <select name="status" value={filtros.status} onChange={handleFiltro}>
            <option value="">Todos</option>
            <option value="abertos">Abertos</option>
            <option value="encerrados">Encerrados</option>
          </select>

          <input
            name="precoMin"
            type="number"
            min="0"
            value={filtros.precoMin}
            onChange={handleFiltro}
            placeholder="Lance inicial mín."
          />

          <input
            name="precoMax"
            type="number"
            min="0"
            value={filtros.precoMax}
            onChange={handleFiltro}
            placeholder="Lance inicial máx."
          />

          <select name="ordenar" value={filtros.ordenar} onChange={handleFiltro}>
            <option value="recentes">Mais recentes</option>
            <option value="encerramento">Encerram antes</option>
            <option value="menorPreco">Menor lance inicial</option>
            <option value="maiorPreco">Maior lance inicial</option>
          </select>

          {temFiltro && (
            <button className="link-perigo" onClick={limparFiltros}>Limpar filtros</button>
          )}
        </div>

        {/* ---------- Resultado ---------- */}
        {erro && <div className="alerta-erro">{erro}</div>}

        {!erro && (
          <p className="texto-cinza resultado-contagem">
            {carregando ? 'Buscando...' : `${resultado.totalItens} carro(s) encontrado(s)`}
          </p>
        )}

        {!carregando && !erro && resultado.itens.length === 0 && (
          <div className="vazio">
            <p>Nenhum carro encontrado com esses filtros. 🚗💨</p>
          </div>
        )}

        <div className={`grade-carros ${carregando && resultado.itens.length > 0 ? 'carregando' : ''}`}>
          {carregando && resultado.itens.length === 0
            ? Array.from({ length: TAMANHO_PAGINA }).map((_, i) => <CardSkeleton key={i} />)
            : resultado.itens.map((carro) => <CarroCard key={carro.id} carro={carro} />)}
        </div>

        {/* ---------- Paginação ---------- */}
        {resultado.totalPaginas > 1 && (
          <div className="paginacao">
            <button
              className="btn btn-claro"
              disabled={pagina === 0}
              onClick={() => setPagina(pagina - 1)}
            >
              ← Anterior
            </button>

            <span>Página {pagina + 1} de {resultado.totalPaginas}</span>

            <button
              className="btn btn-claro"
              disabled={pagina + 1 >= resultado.totalPaginas}
              onClick={() => setPagina(pagina + 1)}
            >
              Próxima →
            </button>
          </div>
        )}
      </main>
    </>
  )
}