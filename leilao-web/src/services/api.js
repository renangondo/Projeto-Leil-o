import axios from 'axios'

const api = axios.create({
    baseUrl : 'http://localhost:8080/api',
})

export function mensagemDeErro(erro) {
    return erro.response?.data?.mensagem ?? 'Não foi possível conectar ao servidor'
}

export default api