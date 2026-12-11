import { Link } from 'react-router-dom'
import { formatarData, formatarMoeda } from '../utils/formatar'
import Contagem from './Contagem'

export default function CarroCard({ carro }) {
    const valorAtual = carro.maiorLance ?? carro.lanceInicial

    return (
        <Link to={`/carros/${carro.id}`} className="card-carro">
            <div className='card-imagem'>
                {carro.fotoUrl ? (
                    <img src={carro.fotoUrl} alt={`${carro.marca} ${carro.modelo}`} />
                ) : (
                    <span className="sem-foto">🚗</span>
                )}
                <span className={`selo ${carro.encerrado ? 'selo-encerrado' : 'selo-aberto'}`}>
                    {carro.encerrado ? 'Encerrado' : 'Aberto'}
                </span>
            </div>

            <div className="card-corpo">
                <h3>{carro.marca} {carro.modelo}</h3>
                <p className="texto-cinza">Ano {carro.ano}</p>

                <p className="rotulo">{carro.maiorLance ? 'Lance atual' : 'Lance inicial'}</p>
                <p className="card-valor">{formatarMoeda(valorAtual)}</p>

                <p className="texto-cinza pequeno">
                    <div className="card-rodape">
                        <span className="texto-cinza pequeno">{carro.totalLances} lance(s)</span>
                        {!carro.encerrado && <Contagem data={carro.dataEncerramento} />}
                    </div>
                </p>
            </div>

        </Link>
    )
}