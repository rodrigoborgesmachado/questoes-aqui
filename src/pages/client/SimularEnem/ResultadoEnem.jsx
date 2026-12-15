import { Link } from 'react-router-dom';
import { formatarNota, montarNotas } from '../../../utils/simuladoEnem';
import { notasDoSimulado } from '../Sisu/comparacaoSisu';

export default function ResultadoEnem({ simulado }) {
    const notas = montarNotas(simulado);
    const avisos = notas.flatMap((item) => item.avisos);
    return (
        <section className="card border-0 shadow-sm mb-4" aria-labelledby="resultado-enem">
            <div className="card-body p-4">
                <h2 id="resultado-enem" className="h5 mb-3">{simulado.concluido ? 'Sua nota estimada' : 'Resultado parcial'}</h2>
                <div className="row g-3">
                    <div className="col-sm-6 col-lg-4">
                        <div className="border rounded-3 p-3 h-100">
                            <div className="small text-body-secondary">Média geral</div>
                            <div className="fs-2 fw-semibold">{formatarNota(simulado.media)}</div>
                            {simulado.media == null && <div className="small text-body-secondary">{simulado.concluido ? 'Aparece quando todas as notas estiverem prontas.' : 'Aparece quando você concluir as três etapas.'}</div>}
                        </div>
                    </div>
                    {notas.map((item) => (
                        <div key={item.chave} className="col-sm-6 col-lg-4">
                            <div className="border rounded-3 p-3 h-100">
                                <div className="small text-body-secondary">{item.nome}</div>
                                <div className="fs-3 fw-semibold">
                                    {formatarNota(item.nota)}
                                    {item.margem != null && <span className="fs-6 fw-normal text-body-secondary ms-1">± {formatarNota(item.margem)}</span>}
                                </div>
                                {item.questoes != null && <div className="small text-body-secondary">{item.acertos} de {item.questoes} acertos</div>}
                                {item.nota == null && <div className="small text-body-secondary">Ainda sem nota</div>}
                            </div>
                        </div>
                    ))}
                </div>
                {avisos.length > 0 && <div className="small text-warning-emphasis mt-3"><i className="bi bi-exclamation-triangle me-1" aria-hidden="true"></i>Nota aproximada. {avisos.join(' ')}</div>}
                <p className="small text-body-secondary mt-3 mb-0">As áreas são calculadas pela TRI com os parâmetros do Inep, e a redação é avaliada por IA. É uma estimativa, sem vínculo com o Inep. A média geral é simples, com o mesmo peso para as cinco notas. <Link to="/enem/como-a-nota-e-calculada">Veja como a nota é calculada</Link>.</p>
                {simulado.concluido && (
                    <div className="d-flex flex-wrap gap-2 mt-3">
                        <Link to="/sisu/comparar" state={{ notas: notasDoSimulado(simulado) }} className="btn btn-primary btn-sm">Comparar com o corte do Sisu</Link>
                        <Link to="/sisu/calculadora-enem" className="btn btn-outline-primary btn-sm">Calcular com os pesos do curso</Link>
                        <Link to="/sisu/notas-de-corte" className="btn btn-outline-primary btn-sm">Ver notas de corte do Sisu</Link>
                    </div>
                )}
            </div>
        </section>
    );
}
