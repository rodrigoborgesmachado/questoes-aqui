import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import ConfirmModal from '../../common/Modals/ConfirmModal/ConfirmModal';
import { selectUserCode } from '../../../services/redux/authSlice';
import { formatarTempoProva } from '../../../utils/meusSimulados';
import { listarAndamento, removerAndamento } from '../../../utils/simuladoAndamento';

export default function SimuladosAndamento() {
    const userCode = useSelector(selectUserCode);
    const [simulados, setSimulados] = useState(() => listarAndamento(userCode));
    const [remover, setRemover] = useState(null);

    const handleRemover = () => {
        removerAndamento(userCode, remover.codigoProva);
        setSimulados(listarAndamento(userCode));
        setRemover(null);
    };

    if (simulados.length === 0) return null;

    return (
        <section className="card border-0 shadow-sm" aria-labelledby="simulados-andamento-title">
            <ConfirmModal
                isOpen={remover !== null}
                title="Remover simulado"
                message={`As ${remover?.respostas.length} respostas de "${remover?.nomeProva}" neste simulado serão descartadas. Deseja remover?`}
                yesLabel="Remover"
                noLabel="Cancelar"
                onYes={handleRemover}
                onNo={() => setRemover(null)}
            />
            <div className="card-body p-4">
                <h2 id="simulados-andamento-title" className="h5 mb-1">{simulados.length > 1 ? 'Simulados em andamento' : 'Simulado em andamento'}</h2>
                <p className="small text-body-secondary mb-0">Continue de onde parou. O progresso fica salvo neste navegador.</p>
                <ul className="list-unstyled mb-0">
                    {simulados.map((item) => (
                        <li key={item.codigoProva} className="d-flex flex-wrap justify-content-between align-items-center gap-3 border-top pt-3 mt-3">
                            <div>
                                <h3 className="h6 mb-1">{item.nomeProva}</h3>
                                <p className="small text-body-secondary mb-0">{item.respostas.length} de {item.total} respondidas · {formatarTempoProva(item.tempo)}</p>
                            </div>
                            <div className="d-flex gap-2">
                                <Link to={`/simulados/prova/${item.codigoProva}`} className="btn btn-primary btn-sm" aria-label={`Continuar ${item.nomeProva}`}>Continuar</Link>
                                <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => setRemover(item)} aria-label={`Remover ${item.nomeProva}`}>Remover</button>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
