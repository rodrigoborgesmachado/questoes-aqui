import React from 'react';
import { Link } from 'react-router-dom';
import { StackedBarList } from '../../admin/Charts/BarList';
import { formatDuration, getAcertosPorMateria, getErrosRevisao, getPontosFracos, getPraticarUrl } from '../../../utils/simuladoResultado';

const DesempenhoSimulado = ({ respostas }) => {
    const materias = getAcertosPorMateria(respostas);
    const pontosFracos = getPontosFracos(respostas);
    const erros = getErrosRevisao(respostas);

    return (
        <>
            {materias.length > 0 && (
                <div className="card border-0 shadow-sm mt-4">
                    <div className="card-body">
                        <h2 className="h5 mb-3">Acerto por matéria</h2>
                        <StackedBarList items={materias} />
                    </div>
                </div>
            )}
            {pontosFracos.length > 0 && (
                <div className="card border-0 shadow-sm mt-4">
                    <div className="card-body">
                        <h2 className="h5 mb-3">Seus pontos fracos</h2>
                        <ul className="list-group list-group-flush">
                            {pontosFracos.map((item) => (
                                <li key={`${item.materia}-${item.assunto}`} className="list-group-item bg-transparent d-flex justify-content-between align-items-center gap-3 px-0">
                                    <div>
                                        <strong className="d-block">{item.assunto || item.materia}</strong>
                                        <span className="small text-body-secondary">{item.assunto ? `${item.materia} · ` : ''}{item.erros} {item.erros === 1 ? 'erro' : 'erros'} em {item.total} {item.total === 1 ? 'questão' : 'questões'}</span>
                                    </div>
                                    <Link to={getPraticarUrl(item)} className="btn btn-outline-primary btn-sm flex-shrink-0" aria-label={`Praticar ${item.assunto || item.materia}`}>Praticar</Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}
            {erros.length > 0 && (
                <div className="card border-0 shadow-sm mt-4">
                    <div className="card-body">
                        <h2 className="h5 mb-3">Revisão dos erros</h2>
                        <ul className="list-group list-group-flush">
                            {erros.map((item) => (
                                <li key={item.codigoQuestao} className="list-group-item bg-transparent d-flex justify-content-between align-items-center gap-3 px-0">
                                    <div>
                                        <strong className="d-block">Questão {item.numeroQuestao}</strong>
                                        <span className="d-block">Você marcou {item.alternativaMarcada}{item.alternativaCorreta ? `, a correta era ${item.alternativaCorreta}` : ''}</span>
                                        <span className="small text-body-secondary">{[item.materia, item.assunto, item.tempo != null && formatDuration(item.tempo)].filter(Boolean).join(' · ')}</span>
                                    </div>
                                    <Link to={`/praticar?id=${item.codigoQuestao}`} className="btn btn-outline-secondary btn-sm flex-shrink-0" aria-label={`Revisar questão ${item.numeroQuestao}`}>Revisar</Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}
        </>
    );
};

export default DesempenhoSimulado;
