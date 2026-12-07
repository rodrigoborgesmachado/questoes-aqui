import React, { useMemo, useState } from 'react';
import { anosNotasCorteUfu, notasCorteUfu } from '../../../../data/ufu/notasCorteUfu';
import { cursosUfu, descricaoOfertaUfu, formatarAcertos, formatarEscore, modalidadesDaOferta, modalidadesUfu, ofertasUfu } from '../../../../utils/vestibularUfu';

const NotasCorteUfu = () => {
    const [periodo, setPeriodo] = useState(anosNotasCorteUfu[0]?.period || '');
    const [curso, setCurso] = useState('');
    const cursos = useMemo(() => cursosUfu(notasCorteUfu, periodo), [periodo]);
    const ofertas = useMemo(() => ofertasUfu(notasCorteUfu, periodo, curso), [periodo, curso]);
    const ano = anosNotasCorteUfu.find((item) => item.period === periodo);

    const changePeriodo = (event) => {
        const novoPeriodo = event.target.value;
        setPeriodo(novoPeriodo);
        if (!cursosUfu(notasCorteUfu, novoPeriodo).includes(curso)) {
            setCurso('');
        }
    };

    return (
        <>
            <p className="small text-body-secondary mb-3"><i className="bi bi-info-circle me-2" aria-hidden="true"></i><strong>1ª fase:</strong> número mínimo de acertos na prova objetiva para ter a redação (e, até 2025, a prova discursiva) corrigida. <strong>Último aprovado:</strong> Escore Final Total (EFT) do último candidato aprovado na 1ª chamada; nas chamadas seguintes a nota costuma ser menor. Não há nota final de 2019-2 nem da Medicina em 2020-2. As informações oficiais são as publicadas pela UFU.</p>
            <div className="card border-0 shadow-sm mb-3">
                <div className="card-body row g-3 align-items-end">
                    <div className="col-sm-4 col-lg-3">
                        <label htmlFor="ufu-periodo" className="form-label">Vestibular</label>
                        <select id="ufu-periodo" className="form-select" value={periodo} onChange={changePeriodo}>
                            {anosNotasCorteUfu.map((item) => <option key={item.period} value={item.period}>{item.period}</option>)}
                        </select>
                    </div>
                    <div className="col-sm-8 col-lg-5">
                        <label htmlFor="ufu-curso" className="form-label">Curso</label>
                        <select id="ufu-curso" className="form-select" value={curso} onChange={(event) => setCurso(event.target.value)}>
                            <option value="">Selecione um curso</option>
                            {cursos.map((item) => <option key={item} value={item}>{item}</option>)}
                        </select>
                    </div>
                    {ano && (
                        <div className="col-lg-4 d-flex flex-wrap gap-3 small">
                            {ano.phase1Url && <a href={ano.phase1Url} target="_blank" rel="noopener noreferrer">Nota de corte oficial<i className="bi bi-box-arrow-up-right ms-1" aria-hidden="true"></i></a>}
                            {ano.finalUrl && <a href={ano.finalUrl} target="_blank" rel="noopener noreferrer">Resultado oficial<i className="bi bi-box-arrow-up-right ms-1" aria-hidden="true"></i></a>}
                        </div>
                    )}
                </div>
            </div>

            {!curso && <p className="text-body-secondary">Escolha um curso para ver as notas de corte de cada modalidade.</p>}

            {ofertas.map((oferta) => (
                <section key={descricaoOfertaUfu(oferta)} className="card border-0 shadow-sm mb-3">
                    <div className="card-body pb-0">
                        <h2 className="h6 mb-1">{oferta.course}</h2>
                        <p className="small text-body-secondary mb-0"><i className="bi bi-geo-alt me-2" aria-hidden="true"></i>{descricaoOfertaUfu(oferta)}</p>
                    </div>
                    <div className="table-responsive">
                        <table className="table align-middle mb-0">
                            <thead>
                                <tr>
                                    <th scope="col" className="ps-3">Modalidade</th>
                                    <th scope="col" className="text-nowrap">1ª fase</th>
                                    <th scope="col" className="text-nowrap">Último aprovado (EFT)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {modalidadesDaOferta(oferta).map((sigla) => (
                                    <tr key={sigla}>
                                        <th scope="row" className="ps-3 fw-normal">
                                            <strong className="d-block">{modalidadesUfu[sigla].nome}</strong>
                                            <small className="text-body-secondary">{modalidadesUfu[sigla].detalhe} · {sigla}</small>
                                        </th>
                                        <td className="text-nowrap">{formatarAcertos(oferta.phase1[sigla])}</td>
                                        <td className="text-nowrap">{formatarEscore(oferta.final[sigla])}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            ))}
        </>
    );
};

export default NotasCorteUfu;
