import Header from '../components/Header'
import { useAuth } from '../context/AuthContext'

export default function Home() {
  const { usuario } = useAuth()

  return (
    <>
      <Header />
      <main className="container">
        <h2>Bem-vindo, {usuario.nome}!</h2>
        <p>Na próxima parte, os carros em leilão vão aparecer aqui.</p>
      </main>
    </>
  )
}