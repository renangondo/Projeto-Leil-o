import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import api, { mensagemDeErro } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function Cadastro() {
    const [nome, setNome] = useState('')
    const [email, setEmail] = useState('')
    const [senha, setSenha] = useState('')
    const [confirmarSenha, setConfirmarSenha] = useState('')
    const [erro, setErro] = useState('')
    const [carregando, setCarregando] = useState(false)

    const [usuario, entrar] = useAuth()
    const navigate = useNavigate

    if (usuario) {
        return <Navigate to="/" replace />
    }

    async function handleSubmit(e) {
        e.preventDefault()
        setErro('')

        // Validação simples no front, antes de chamar a API
        if (senha !== confirmarSenha) {
            setErro("As senhas não conferem")
            return
        }

        setCarregando(true)
        try {
            const resposta = await api.post('/auth/cadastro', { nome, email, senha })
            entrar(resposta.data) // já deixa o usuário logado após cadastrar
            navigate('/')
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
                <p className="subtitulo">Crie sua conta</p>

                {erro && <div className="alerta-erro">{erro}</div>}

                <label>
                    Nome
                    <input value={nome} onChange={(e) => setNome(e.target.value)} required />
                </label>

                <label>
                    E-mail
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </label>

                <label>
                    Senha
                    <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required />
                </label>

                <label>
                    Confirmar senha
                    <input type="password" value={confirmarSenha} onChange={(e) => setConfirmarSenha(e.target.value)} required />
                </label>

                <button className="btn btn-primario" disabled={carregando}>
                    {carregando ? 'Cadastrando...' : 'Cadastrar'}
                </button>

                <p className="auth-link">
                    Já tem conta? <Link to="/login">Entrar</Link>
                </p>
            </form>
        </div>
    )

}