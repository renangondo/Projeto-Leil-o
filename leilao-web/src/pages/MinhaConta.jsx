import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import api, { mensagemDeErro } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function MinhaConta() {
  const { usuario, atualizarUsuario, sair } = useAuth()
  const navigate = useNavigate()

  // O formulário já começa preenchido com os dados do usuário logado
  const [form, setForm] = useState({
    nome: usuario.nome,
    email: usuario.email,
    senhaAtual: '',
    novaSenha: '',
    confirmarSenha: '',
  })
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [erroExcluir, setErroExcluir] = useState('')

  function handleChange(e) {
    const { name, value } = e.target
    setForm({ ...form, [name]: value })
  }

  async function handleSalvar(e) {
    e.preventDefault()
    setErro('')
    setSucesso('')

    if (form.novaSenha && form.novaSenha !== form.confirmarSenha) {
      setErro('A nova senha e a confirmação não conferem')
      return
    }

    setSalvando(true)
    try {
      const resposta = await api.put('/usuarios/me', {
        nome: form.nome,
        email: form.email,
        senhaAtual: form.senhaAtual || null,
        novaSenha: form.novaSenha || null,
      })

      atualizarUsuario(resposta.data)

      entrar(resposta.data) // atualiza o usuário no Context e no localStorage
      setForm({ ...form, senhaAtual: '', novaSenha: '', confirmarSenha: '' })
      setSucesso('Dados atualizados com sucesso!')
    } catch (error) {
      setErro(mensagemDeErro(error))
    } finally {
      setSalvando(false)
    }
  }

  async function handleExcluir() {
    setErroExcluir('')

    const confirmou = window.confirm(
      'Tem certeza que deseja excluir sua conta? Essa ação não pode ser desfeita.'
    )
    if (!confirmou) return

    try {
      await api.delete('/usuarios/me')
      sair()
      navigate('/login')
    } catch (error) {
      setErroExcluir(mensagemDeErro(error))
    }
  }

  return (
    <>
      <Header />
      <main className="container">
        <h1 className="titulo-pagina">Minha conta</h1>

        <form className="form-card" onSubmit={handleSalvar}>
          {erro && <div className="alerta-erro">{erro}</div>}
          {sucesso && <div className="alerta-sucesso">{sucesso}</div>}

          <h2 className="secao-titulo">Dados pessoais</h2>

          <label>
            Nome
            <input name="nome" value={form.nome} onChange={handleChange} required />
          </label>

          <label>
            E-mail
            <input name="email" type="email" value={form.email} onChange={handleChange} required />
          </label>

          <h2 className="secao-titulo">Alterar senha (opcional)</h2>

          <label>
            Senha atual
            <input
              name="senhaAtual"
              type="password"
              autoComplete="current-password"
              value={form.senhaAtual}
              onChange={handleChange}
            />
          </label>

          <div className="form-linha">
            <label>
              Nova senha
              <input
                name="novaSenha"
                type="password"
                autoComplete="new-password"
                value={form.novaSenha}
                onChange={handleChange}
              />
            </label>
            <label>
              Confirmar nova senha
              <input
                name="confirmarSenha"
                type="password"
                autoComplete="new-password"
                value={form.confirmarSenha}
                onChange={handleChange}
              />
            </label>
          </div>

          <button className="btn btn-primario" disabled={salvando}>
            {salvando ? 'Salvando...' : 'Salvar alterações'}
          </button>
        </form>

        <div className="zona-perigo">
          <h2 className="secao-titulo">Excluir conta</h2>
          <p className="texto-cinza">
            Ao excluir sua conta, você perde o acesso ao sistema. Contas que já deram lances não podem ser excluídas.
          </p>

          {erroExcluir && <div className="alerta-erro">{erroExcluir}</div>}

          <button className="btn btn-perigo" onClick={handleExcluir}>
            Excluir minha conta
          </button>
        </div>
      </main>
    </>
  )
}