import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import api, { mensagemDeErro } from '../services/api'
import { converterImagem } from '../utils/imagem'

// Data/hora atual no formato que o input datetime-local espera: "2026-12-01T21:40"
function agoraParaInput() {
    const agora = new Date()
    agora.setMinutes(agora.getMinutes() - agora.getTimezoneOffset())
    return agora.toISOString().slice(0, 16)
}

export default function NovoCarro() {
    const navigate = useNavigate()

    const [form, setForm] = useState({
        marca: '',
        modelo: '',
        ano: '',
        fotoUrl: '',
        descricao: '',
        lanceInicial: '',
        dataEncerramento: '',
    })
    const [erro, setErro] = useState('')
    const [salvando, setSalvando] = useState(false)

    // Uma função só para atualizar qualquer campo do formulário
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

        try {
            const resposta = await api.post('/carros', {
                ...form,
                ano: Number(form.ano),
                lanceInicial: Number(form.lanceInicial),
                fotoUrl: form.fotoUrl.trim() || null,
                descricao: form.descricao.trim() || null,
            })
            navigate(`/carros/${resposta.data.id}`) // vai para a página do carro criado
        } catch (error) {
            setErro(mensagemDeErro(error))
        } finally {
            setSalvando(false)
        }
    }

    return (
        <>
            <Header />
            <main className="container">
                <Link to="/" className="voltar">← Voltar para os leilões</Link>
                <h1 className="titulo-pagina">Anunciar carro</h1>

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
                        Foto do carro (opcional)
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
                        {salvando ? 'Salvando...' : 'Publicar leilão'}
                    </button>
                </form>
            </main>
        </>
    )
}