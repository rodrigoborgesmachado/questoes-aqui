import React, { useMemo, useState } from 'react';
import { anosNotasCorteIftm, notasCorteIftm } from '../../../../data/iftm/notasCorteIftm';
import { campiIftm, cursosIftm, formatarPontos, gruposDaNota, gruposIftm, notasCorteIftmPorAno, percentualAcertos } from '../../../../utils/processoSeletivoIftm';

const cursos = cursosIftm(notasCorteIftm);

const NotasCorteIftm = () => {
    const [curso, setCurso] = useState('');
    const [campus, setCampus] = useState('');
    const campi = useMemo(() => campiIftm(notasCorteIftm, curso), [curso]);
    const anos = useMemo(() => notasCorteIftmPorAno(notasCorteIftm, anosNotasCorteIftm, curso, campus), [curso, campus]);

    const changeCurso = (event) => {
        setCurso(event.target.value);
        setCampus('');
    };

    return (
        <>
            <p className="small text-body-secondary mb-3"><i className="bi bi-info-circle me-2" aria-hidden="true"></i>A nota de corte é a nota do último candidato classificado no resultado final (1ª chamada) de cada grupo de vagas dos Cursos Técnicos Integrados; nas chamadas seguintes ela costuma ser menor. Só há notas de 2025/1 e 2026/1: dos anos anteriores não foram disponibilizadas as notas para aferição da nota de corte. As informações oficiais são as publicadas pelo IFTM.</p>
            <div className="card border-0 shadow-sm mb-3">
                <div className="card-body row g-3 align-items-end">
                    <div className="col-sm-7 col-lg-5">
                        <label htmlFor="iftm-curso" className="form-label">Curso</label>
                        <select id="iftm-curso" className="form-select" value={curso} onChange={changeCurso}>
                            <option value="">Selecione um curso</option>
                            {cursos.map((item) => <option key={item} value={item}>{item}</option>)}
                        </select>
                    </div>
                    <div className="col-sm-5 col-lg-4">
                        <label htmlFor="iftm-campus" className="form-label">Campus</label>
                        <select id="iftm-campus" className="form-select" value={campus} disabled={!curso} onChange={(event) => setCampus(event.target.value)}>
                            <option value="">Todos os campi</option>
                            {campi.map((item) => <option key={item} value={item}>{item}</option>)}
                        </select>
                    </div>
                </div>
            </div>

            {!curso && <p className="text-body-secondary">Escolha um curso para ver as notas de corte de cada ano.</p>}

            {anos.map((ano) => (
                <section key={ano.period} className="card border-0 shadow-sm mb-3">
                    <div className="card-body d-flex flex-wrap justify-content-between align-items-start gap-2">
                        <div>
                            <h2 className="h6 mb-1">Processo seletivo {ano.period}</h2>
                            <p className="small text-body-secondary mb-0"><i className="bi bi-building me-2" aria-hidden="true"></i>{ano.board}{ano.questions && ` · prova de ${ano.questions} questões`}</p>
                        </div>
                        <a href={ano.resultUrl} target="_blank" rel="noopener noreferrer" className="small">Resultado oficial<i className="bi bi-box-arrow-up-right ms-1" aria-hidden="true"></i></a>
                    </div>
                    {ano.rows.map((nota) => (
                        <div key={nota.campus} className="table-responsive">
                            <table className="table align-middle mb-0">
                                <caption className="caption-top ps-3 pb-1"><i className="bi bi-geo-alt me-2" aria-hidden="true"></i>Campus {nota.campus}</caption>
                                <thead>
                                    <tr>
                                        <th scope="col" className="ps-3">Grupo de vagas</th>
                                        <th scope="col" className="text-nowrap">Nota de corte</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {gruposDaNota(nota).map((sigla) => {
                                        const percentual = percentualAcertos(nota.cutoffs[sigla], ano.questions);
                                        return (
                                            <tr key={sigla}>
                                                <th scope="row" className="ps-3 fw-normal">
                                                    <strong className="d-block">{gruposIftm[sigla].nome}</strong>
                                                    <small className="text-body-secondary">{gruposIftm[sigla].detalhe} · {sigla}</small>
                                                </th>
                                                <td className="text-nowrap">
                                                    <strong className="d-block">{formatarPontos(nota.cutoffs[sigla])}</strong>
                                                    {percentual !== null && <small className="text-body-secondary">{percentual}% de acertos</small>}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ))}
                    {ano.note && <p className="small text-body-secondary px-3 py-2 mb-0">{ano.note}</p>}
                </section>
            ))}
        </>
    );
};

export default NotasCorteIftm;
