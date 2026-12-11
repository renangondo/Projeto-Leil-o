import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Header() {
  const { usuario, sair } = useAuth()
  const navigate = useNavigate()

  // "Renan Luiz Gondo" → "RL"
  const iniciais = (usuario?.nome ?? '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join('')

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
        </nav>
      </div>

      <div className="header-usuario">
        <Link to="/minha-conta" className="avatar-link" title="Minha conta">
          <div className="avatar">{iniciais}</div>
          <span className="avatar-nome">{usuario?.nome}</span>
        </Link>
        <button className="btn btn-secundario" onClick={handleSair}>Sair</button>
      </div>
    </header>
  )
}