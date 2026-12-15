import { descreverPesos, descreverSituacao, nomeCota, nomesAreas } from './comparacaoSisu';
import { formatScore } from './sisuUtils';

export default function OfertaSisu({ oferta, ano }) {
    return (
        <article className="card border-0 shadow-sm">
            <div className="card-body p-4">
                <div className="d-flex flex-wrap justify-content-between gap-3">
                    <div>
                        <h3 className="h5 mb-1">{oferta.curso}</h3>
                        <p className="mb-1">{oferta.instituicao}{oferta.sigla && ` (${oferta.sigla})`}</p>
                        <p className="small text-body-secondary mb-0">{[oferta.campus, oferta.municipio, oferta.uf, oferta.turno, oferta.grau].filter(Boolean).join(' · ')}</p>
                    </div>
                    <div className="text-sm-end">
                        <div className="small text-body-secondary">Sua nota neste curso</div>
                        <div className="fs-3 fw-semibold">{formatScore(oferta.nota)}</div>
                    </div>
                </div>
                <p className="small text-body-secondary mt-2 mb-0">Pesos: {descreverPesos(oferta.pesos)}</p>
                {oferta.notasFaltantes.length > 0 && <div className="alert alert-info mt-3 mb-0" role="status">Para calcular a nota neste curso, informe também: {nomesAreas(oferta.notasFaltantes)}.</div>}
                {oferta.minimasNaoAtingidas.length > 0 && <div className="alert alert-warning mt-3 mb-0" role="status">Você não atinge a nota mínima exigida em: {nomesAreas(oferta.minimasNaoAtingidas)}. Sem ela, não é possível concorrer, mesmo com a nota acima do corte.</div>}
                <ul className="list-unstyled mt-3 mb-0">
                    {oferta.modalidades.map((modalidade) => {
                        const situacao = descreverSituacao(modalidade, ano);
                        return (
                            <li key={modalidade.cota} className="sisu-modalidade">
                                <div>
                                    <strong className="d-block">{nomeCota(modalidade.cota)}</strong>
                                    <span className="small text-body-secondary">{modalidade.corte == null ? `${modalidade.vagas} ${modalidade.vagas === 1 ? 'vaga' : 'vagas'}` : `Corte ${formatScore(modalidade.corte)} · ${modalidade.vagas} ${modalidade.vagas === 1 ? 'vaga' : 'vagas'}`}</span>
                                </div>
                                <span className={`text-${situacao.cor}-emphasis`}><i className={`bi ${situacao.icone} me-2`} aria-hidden="true"></i>{situacao.texto}</span>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </article>
    );
}
