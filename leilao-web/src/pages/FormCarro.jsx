import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Header from '../components/Header'
import api, { mensagemDeErro } from '../services/api'
import { converterImagem } from '../utils/imagem'

const FORM_VAZIO = {
  marca: '',
  modelo: '',
  ano: '',
  fotoUrl: '',
  descricao: '',
  lanceInicial: '',
  dataEncerramento: '',
}

// Data/hora atual no formato do input datetime-local: "2026-12-10T16:40"
function agoraParaInput() {
  const agora = new Date()
  agora.setMinutes(agora.getMinutes() - agora.getTimezoneOffset())
  return agora.toISOString().slice(0, 16)
}

export default function FormCarro() {
  const { id } = useParams()          // existe só na rota de edição
  const editando = Boolean(id)        // true = editar, false = criar
  const navigate = useNavigate()

  const [form, setForm] = useState(FORM_VAZIO)
  const [carregando, setCarregando] = useState(editando)
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  // Na edição: busca o carro e preenche o formulário
  useEffect(() => {
    if (!editando) return

    api.get(`/carros/${id}`)
      .then((resposta) => {
        const carro = resposta.data
        setForm({
          marca: carro.marca,
          modelo: carro.modelo,
          ano: String(carro.ano),
          fotoUrl: carro.fotoUrl ?? '',
          descricao: carro.descricao ?? '',
          lanceInicial: String(carro.lanceInicial),
          dataEncerramento: carro.dataEncerramento.slice(0, 16), // "2026-12-10T20:00:00" → "2026-12-10T20:00"
        })
      })
      .catch((error) => setErro(mensagemDeErro(error)))
      .finally(() => setCarregando(false))
  }, [id, editando])

  function handleChange(e) {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
  }

  async function handleFoto(e) {
    const arquivo = e.target.files[0]
    if (!arquivo) return

    try {
      const imagem = await converterImagem(arquivo)
      setForm({ ...form, fotoUrl: imagem })
    } catch (error) {
      setErro(error.message)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setErro('')
    setSalvando(true)

    const dados = {
      ...form,
      ano: Number(form.ano),
      lanceInicial: Number(form.lanceInicial),
      fotoUrl: form.fotoUrl.trim() || null,
      descricao: form.descricao.trim() || null,
    }

    try {
      const resposta = editando
        ? await api.put(`/carros/${id}`, dados)
        : await api.post('/carros', dados)

      navigate(`/carros/${resposta.data.id}`)
    } catch (error) {
      setErro(mensagemDeErro(error))
    } finally {
      setSalvando(false)
    }
  }

  if (carregando) {
    return (
      <>
        <Header />
        <main className="container"><p>Carregando...</p></main>
      </>
    )
  }

  return (
    <>
      <Header />
      <main className="container">
        <Link to={editando ? '/meus-anuncios' : '/'} className="voltar">← Voltar</Link>
        <h1 className="titulo-pagina">{editando ? 'Editar anúncio' : 'Anunciar carro'}</h1>

        <form className="form-card" onSubmit={handleSubmit}>
          {erro && <div className="alerta-erro">{erro}</div>}

          <div className="form-linha">
            <label>
              Marca
              <input name="marca" value={form.marca} onChange={handleChange} placeholder="Ex: Volkswagen" required />
            </label>
            <label>
              Modelo
              <input name="modelo" value={form.modelo} onChange={handleChange} placeholder="Ex: Gol GTI" required />
            </label>
          </div>

          <div className="form-linha">
            <label>
              Ano
              <input
                name="ano"
                type="number"
                min="1900"
                max={new Date().getFullYear() + 1}
                value={form.ano}
                onChange={handleChange}
                required
              />
            </label>
            <label>
              Lance inicial (R$)
              <input
                name="lanceInicial"
                type="number"
                step="0.01"
                min="0.01"
                value={form.lanceInicial}
                onChange={handleChange}
                required
              />
            </label>
          </div>

          <label>
            Encerramento do leilão
            <input
              name="dataEncerramento"
              type="datetime-local"
              min={agoraParaInput()}
              value={form.dataEncerramento}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Foto do carro {editando ? '(escolha outra para trocar)' : '(opcional)'}
            <input type="file" accept="image/*" onChange={handleFoto} />
          </label>

          {form.fotoUrl && (
            <div className="previa-foto">
              <img src={form.fotoUrl} alt="Prévia" onError={(e) => { e.currentTarget.style.display = 'none' }} />
            </div>
          )}

          <label>
            Descrição (opcional)
            <textarea
              name="descricao"
              rows="4"
              maxLength="1000"
              value={form.descricao}
              onChange={handleChange}
              placeholder="Estado de conservação, quilometragem, opcionais..."
            />
          </label>

          <button className="btn btn-primario" disabled={salvando}>
            {salvando ? 'Salvando...' : editando ? 'Salvar alterações' : 'Publicar leilão'}
          </button>
        </form>
      </main>
    </>
  )
}