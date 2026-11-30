import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    // Ao abri o Site, tenta recuperar o usuario salvo do navegador
    const [usuario, SetUsuario] = useState(() => {
        const salvo = localStorage.getItem('usuario')
        return salvo ? JSON.parse(salvo) : null // IF e ELSE
    })

    function entrar (dadosUsuario) {
        localStorage.setItem('usuario', JSON.stringify(dadosUsuario))
        SetUsuario(dadosUsuario)
    }

    function sair () {
        localStorage.removeItem('usuario')
        SetUsuario(null)
    }

     return (
    <AuthContext.Provider value={{ usuario, entrar, sair }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
    return useContext(AuthContext)
}