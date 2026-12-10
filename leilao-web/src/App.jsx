import { Navigate, Route, Routes } from 'react-router-dom'
import RotaPrivada from './components/RotaPrivada'
import Login from './pages/Login'
import Cadastro from './pages/Cadastro'
import Home from './pages/Home'
import CarroDetalhe from './pages/CarroDetalhes'
import NovoCarro from './pages/NovoCarro'
import MinhaConta from './pages/MinhaConta'

export default function App() {
  return (
    <Routes>
      <Route path='/login' element={<Login/>}/>
      <Route path='/cadastro' element={<Cadastro/>}/>

      <Route path='/' element={<RotaPrivada><Home/></RotaPrivada>}/>
      <Route path='/carros/:id' element={<RotaPrivada><CarroDetalhe /></RotaPrivada>}></Route>
      <Route path="/carros/novo" element={<RotaPrivada><NovoCarro /></RotaPrivada>} />
      <Route path="/minha-conta" element={<RotaPrivada><MinhaConta /></RotaPrivada>} />

      {/* Qualquer endereço desconhecido volta para a Home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}