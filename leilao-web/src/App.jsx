import { Navigate, Route, Routes } from 'react-router-dom'
import RotaPrivada from './components/RotaPrivada'
import Login from './pages/Login'
import Cadastro from './pages/Cadastro'
import Home from './pages/Home'
import CarroDetalhe from './pages/CarroDetalhes'
import MinhaConta from './pages/MinhaConta'
import FormCarro from './pages/FormCarro'
import MeusAnuncios from './pages/MeusAnuncios'

export default function App() {
  return (
    <Routes>
      <Route path='/login' element={<Login/>}/>
      <Route path='/cadastro' element={<Cadastro/>}/>

      <Route path='/' element={<RotaPrivada><Home/></RotaPrivada>}/>
      <Route path='/carros/:id' element={<RotaPrivada><CarroDetalhe /></RotaPrivada>}></Route>
      <Route path="/minha-conta" element={<RotaPrivada><MinhaConta /></RotaPrivada>} />
      <Route path="/carros/novo" element={<RotaPrivada><FormCarro key="novo" /></RotaPrivada>} />
      <Route path="/carros/:id/editar" element={<RotaPrivada><FormCarro key="editar" /></RotaPrivada>} />
      <Route path="/meus-anuncios" element={<RotaPrivada><MeusAnuncios /></RotaPrivada>} />

      {/* Qualquer endereço desconhecido volta para a Home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}