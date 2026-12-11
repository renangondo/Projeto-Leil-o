import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Header() {
  const { usuario, sair } = useAuth()
  const navigate = useNavigate()

  function handleSair() {
    sair()
    navigate('/login')
  }

  return (
    <header className="header">
      <div className="header-esquerda">
        <Link to="/" className="logo">🚗 AutoLeilão</Link>

        <nav className="header-nav">
          <NavLink to="/" end>Leilões</NavLink>
          <NavLink to="/carros/novo">+ Anunciar carro</NavLink>
          <NavLink to="/meus-anuncios">Meus anúncios</NavLink>
          <NavLink to="/minha-conta">Minha conta</NavLink>
        </nav>
      </div>

      <div className="header-usuario">
        <span>Olá, <strong>{usuario?.nome}</strong></span>
        <button className="btn btn-secundario" onClick={handleSair}>Sair</button>
      </div>
    </header>
  )
}