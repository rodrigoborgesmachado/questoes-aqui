import { Link } from 'react-router-dom';
import { notasDoSimulado } from '../../../pages/client/Sisu/comparacaoSisu';
import { descreverTentativa, formatarDataTentativa } from '../../../utils/meusSimulados';
import { formatarNota, montarNotas } from '../../../utils/simuladoEnem';

export default function TentativaEnemCard({ tentativa, tentativas }) {
    const { etapas, concluidas, aguardandoCorrecao, restante, acao, url } = descreverTentativa(tentativa, tentativas);
    const notas = montarNotas(tentativa).filter((item) => item.nota != null);

    return (
        <article className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex flex-column p-4">
                <div className="d-flex justify-content-between align-items-start gap-3 mb-3">
                    <div>
                        <h3 className="h5 mb-1">Enem {tentativa.ano}</h3>
                        <p className="small text-body-secondary mb-0">Começou em {formatarDataTentativa(tentativa.created)} · {concluidas} de 3 etapas</p>
                    </div>
                    {tentativa.media != null && (
                        <div className="text-end flex-shrink-0">
                            <div className="fs-4 fw-semibold text-app-primary">{formatarNota(tentativa.media)}</div>
                            <div className="small text-body-secondary">média geral</div>
                        </div>
                    )}
                </div>
                <ul className="list-unstyled small mb-3">
                    {etapas.map((etapa) => (
                        <li key={etapa.etapa} className="d-flex justify-content-between gap-2 py-1">
                            <span><i className={`bi ${etapa.concluida ? 'bi-check-circle-fill text-success' : 'bi-circle text-body-secondary'} me-2`} aria-hidden="true"></i>{etapa.titulo}</span>
                            <span className="text-body-secondary text-end">{etapa.situacao}</span>
                        </li>
                    ))}
                </ul>
                {restante && <p className="small mb-3"><i className="bi bi-stopwatch me-2" aria-hidden="true"></i>O relógio está correndo: restam {restante}.</p>}
                {aguardandoCorrecao && <p className="small mb-3">Corrija a redação para ver a média geral.</p>}
                {notas.length > 0 && (
                    <dl className="row row-cols-2 g-2 small border-top pt-2 mb-3">
                        {notas.map((item) => (
                            <div key={item.chave} className="col">
                                <dt className="fw-normal text-body-secondary">{item.nome}</dt>
                                <dd className="fw-semibold mb-0">{formatarNota(item.nota)}</dd>
                            </div>
                        ))}
                    </dl>
                )}
                <div className="d-flex flex-wrap gap-2 mt-auto">
                    <Link to={url} className="btn btn-primary btn-sm">{acao}</Link>
                    {tentativa.media != null && <Link to="/sisu/comparar" state={{ notas: notasDoSimulado(tentativa) }} className="btn btn-outline-primary btn-sm">Comparar com o corte do Sisu</Link>}
                </div>
            </div>
        </article>
    );
}
