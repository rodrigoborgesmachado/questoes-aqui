import React from 'react';
import { Link } from 'react-router-dom';
import redacaoEnem from '../../../../data/enem/redacaoEnem';

const totalPontos = redacaoEnem.criteria.reduce((soma, criterio) => soma + criterio.points, 0);

const RedacaoEnem = () => (
    <>
        <p className="text-body-secondary mb-3">{redacaoEnem.lead}</p>
        <div className="alert alert-info d-flex flex-wrap align-items-center justify-content-between gap-2"><span>Pratique a redação do Enem com os temas anteriores, correção por IA nas cinco competências e histórico na sua conta. Exclusivo Premium.</span><Link to="/redacao/enem" className="btn btn-primary btn-sm">Treinar redação Enem</Link></div>
        <div className="row g-3 mb-4">
            {redacaoEnem.facts.map((fato) => (
                <div key={fato.title} className="col-sm-6 col-xl-3">
                    <article className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <span className="client-icon-circle mb-2"><i className={`bi bi-${fato.icon}`} aria-hidden="true"></i></span>
                            <h2 className="h6 mb-1">{fato.title}</h2>
                            <p className="small text-body-secondary mb-0">{fato.text}</p>
                        </div>
                    </article>
                </div>
            ))}
        </div>
        <div className="row g-3 mb-4">
            <div className="col-lg-6">
                <article className="card border-0 shadow-sm h-100">
                    <div className="card-body">
                        <h2 className="h6 mb-2">Como é a prova</h2>
                        <ul className="small mb-0">
                            {redacaoEnem.format.map((item) => <li key={item} className="mb-1">{item}</li>)}
                        </ul>
                    </div>
                </article>
            </div>
            <div className="col-lg-6">
                <article className="card border-0 shadow-sm h-100">
                    <div className="card-body">
                        <h2 className="h6 mb-2">Competências avaliadas</h2>
                        <ul className="list-unstyled small mb-0">
                            {redacaoEnem.criteria.map((criterio) => (
                                <li key={criterio.name} className="d-flex justify-content-between gap-3 py-1 border-bottom">
                                    <span>{criterio.name}</span>
                                    <strong className="text-nowrap">{criterio.points} pontos</strong>
                                </li>
                            ))}
                            <li className="d-flex justify-content-between gap-3 py-1 fw-semibold">
                                <span>Total</span>
                                <span className="text-nowrap">{totalPontos} pontos</span>
                            </li>
                        </ul>
                    </div>
                </article>
            </div>
        </div>
        <article className="card border-0 shadow-sm mb-4">
            <div className="card-body">
                <h2 className="h6 mb-2"><i className="bi bi-exclamation-triangle text-danger me-2" aria-hidden="true"></i>O que zera a redação</h2>
                <ul className="small mb-2">
                    {redacaoEnem.zero.map((item) => <li key={item} className="mb-1">{item}</li>)}
                </ul>
                <p className="small text-body-secondary mb-0">{redacaoEnem.humanRights}</p>
            </div>
        </article>
        <p className="small text-body-secondary mb-4"><i className="bi bi-info-circle me-2" aria-hidden="true"></i>{redacaoEnem.source}</p>
        <h2 className="h5 mb-3">Temas anteriores</h2>
        <div className="row g-3">
            {redacaoEnem.editions.map((edicao) => (
                <div key={edicao.id} className="col-lg-6">
                    <article className="card border-0 shadow-sm h-100">
                        <div className="card-body d-flex flex-column">
                            <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                                <h3 className="h6 mb-0">{edicao.title}</h3>
                                <a href={edicao.url} target="_blank" rel="noopener noreferrer" className="small">Caderno oficial<i className="bi bi-box-arrow-up-right ms-1" aria-hidden="true"></i></a>
                            </div>
                            <p className="small text-body-secondary">{edicao.proposals[0].theme}</p>
                            <Link to={`/redacao/enem/${edicao.period}`} className="btn btn-primary btn-sm align-self-start mt-auto">Treinar este tema</Link>
                        </div>
                    </article>
                </div>
            ))}
        </div>
    </>
);

export default RedacaoEnem;
