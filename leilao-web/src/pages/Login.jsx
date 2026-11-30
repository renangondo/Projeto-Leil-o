import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import api, { mensagemDeErro } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function login() {
    const [email, setEmail] = useState('')
    const [senha, setSenha] = useState('')
    const [erro, setErro] = useState('')
    const [carregando, setCarregando] = useState(false)

    const { usuario, entrar } = useAuth()
    const navigate = useNavigate()

    // Se já está logado, não faz sentido ver a tela de login
    if (usuario) {
        return <Navigate to="/" replace />
    }

    async function handleSubmit(e) {
        e.preventDefault()
        setErro('')
        setCarregando(true)

        try {
            const resposta = await api.post('/auth/login', { email, senha })
            entrar(resposta.data)
            navigate("/")
        } catch (error) {
            setErro(mensagemDeErro(error))
        } finally {
            setCarregando(false)
        }
    }
    return (
        <div className="auth-pagina">
            <form className="auth-card" onSubmit={handleSubmit}>
                <h1>🚗 AutoLeilão</h1>
                <p className="subtitulo">Entre para dar seus lances</p>

                {erro && <div className="alerta-erro">{erro}</div>}

                <label>
                    E-mail
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </label>

                <label>
                    Senha
                    <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required />
                </label>

                <button className="btn btn-primario" disabled={carregando}>
                    {carregando ? 'Entrando...' : 'Entrar'}
                </button>

                <p className="auth-link">
                    Não tem conta? <Link to="/cadastro">Cadastre-se</Link>
                </p>
            </form>
        </div>
    )
}

