import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Rodape from './Rodape'

export default function RotaPrivada({ children }) {
  const { usuario } = useAuth()

  if (!usuario) {
    return <Navigate to="/login" replace />
  }

  return (
    <>
      {children}
      <Rodape />
    </>
  )
}