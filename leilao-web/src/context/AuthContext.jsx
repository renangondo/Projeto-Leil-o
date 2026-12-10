import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  // Só considera logado se tiver o usuário E o token salvos
  const [usuario, setUsuario] = useState(() => {
    const salvo = localStorage.getItem('usuario')
    const token = localStorage.getItem('token')
    return salvo && token ? JSON.parse(salvo) : null
  })

  // Recebe a resposta do login/cadastro: { token, usuario }
  function entrar({ token, usuario }) {
    localStorage.setItem('token', token)
    localStorage.setItem('usuario', JSON.stringify(usuario))
    setUsuario(usuario)
  }

  // Usado pela Minha Conta: atualiza só os dados, o token continua o mesmo
  function atualizarUsuario(dados) {
    localStorage.setItem('usuario', JSON.stringify(dados))
    setUsuario(dados)
  }

  function sair() {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    setUsuario(null)
  }

  return (
    <AuthContext.Provider value={{ usuario, entrar, atualizarUsuario, sair }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}