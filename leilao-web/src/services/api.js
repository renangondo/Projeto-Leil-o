import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
})

// ANTES de cada requisição: coloca o token no cabeçalho
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// DEPOIS de cada resposta: se o token venceu ou é inválido (401), desloga
api.interceptors.response.use(
  (resposta) => resposta,
  (erro) => {
    const ehRotaDeLogin = erro.config?.url?.startsWith('/auth')

    if (erro.response?.status === 401 && !ehRotaDeLogin) {
      localStorage.removeItem('token')
      localStorage.removeItem('usuario')
      window.location.href = '/login'
    }
    return Promise.reject(erro)
  }
)

export function mensagemDeErro(erro) {
  if (erro.response?.data?.mensagem) {
    return erro.response.data.mensagem
  }
  if (erro.response) {
    return `Erro ${erro.response.status} ao acessar o servidor`
  }
  return 'Não foi possível conectar ao servidor'
}

export default api