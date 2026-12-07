import React from 'react';
import processosIftm from '../../../../data/iftm/processosIftm';
import { formatarDataProcesso, ordenarProcessos, statusProcessoLabels } from '../../../../utils/vestibularUfu';

const processos = ordenarProcessos(processosIftm);

const ProcessosIftm = () => (
    <>
        <p className="small text-body-secondary mb-3"><i className="bi bi-info-circle me-2" aria-hidden="true"></i>Datas, editais, cadernos de prova, gabaritos e resultados dos processos seletivos dos Cursos Técnicos Integrados do IFTM. As informações oficiais são as publicadas pelo IFTM, e os links abrem o site oficial em uma nova aba.</p>
        <div className="row g-3">
            {processos.map((processo) => (
                <div key={processo.id} className="col-lg-6">
                    <article className="card border-0 shadow-sm h-100">
                        <div className="card-body d-flex flex-column">
                            <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                                <h2 className="h6 mb-0">{processo.title}</h2>
                                <span className={`badge rounded-pill ${processo.status === 'encerrado' ? 'text-bg-secondary' : 'text-bg-success'}`}>{statusProcessoLabels[processo.status] || processo.status}</span>
                            </div>
                            <p className="small text-body-secondary mb-3"><i className="bi bi-building me-2" aria-hidden="true"></i>{processo.board}</p>
                            {processo.dates.length > 0 && (
                                <ul className="list-unstyled small mb-3">
                                    {processo.dates.map((data) => (
                                        <li key={data.label} className="d-flex justify-content-between gap-3 py-1 border-bottom">
                                            <span><i className="bi bi-calendar-event me-2 text-body-secondary" aria-hidden="true"></i>{data.label}</span>
                                            <strong className="text-nowrap">{formatarDataProcesso(data)}</strong>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            {processo.campi?.length > 0 && <p className="small text-body-secondary mb-3"><i className="bi bi-geo-alt me-2" aria-hidden="true"></i>{processo.campi.join(' · ')}</p>}
                            <div className="d-flex flex-wrap gap-2 mt-auto">
                                {processo.links.map((link) => (
                                    <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" className="btn btn-outline-secondary btn-sm">
                                        <i className={`bi bi-${link.icon || 'box-arrow-up-right'} me-1`} aria-hidden="true"></i>{link.label}
                                    </a>
                                ))}
                                <a href={processo.officialUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline-primary btn-sm">
                                    Página oficial<i className="bi bi-box-arrow-up-right ms-1" aria-hidden="true"></i>
                                </a>
                            </div>
                        </div>
                    </article>
                </div>
            ))}
        </div>
    </>
);

export default ProcessosIftm;
