import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Header() {
    const { usuario, sair } = useAuth()
    const navigate = useNavigate

    function handleSair() {
        sair()
        navigate("/login")
    }

    return (
        <header className='header'>
            <Link to="/" className='logo'>🚗 AutoLeilão</Link>

            <div className="header-usuario">
                <span>Olá, <strong>{usuario?.nome}</strong></span>
                <button className="btn btn-secundario" onClick={handleSair}>Sair</button>
            </div>
        </header>
    )
}