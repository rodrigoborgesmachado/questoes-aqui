import React from 'react';
import { Link } from 'react-router-dom';
import redacaoUfu from '../../../../data/ufu/redacaoUfu';
import { ordenarProcessos, urlRedacaoAprovaUfu } from '../../../../utils/vestibularUfu';

const edicoes = ordenarProcessos(redacaoUfu.editions);
const totalPontos = redacaoUfu.criteria.reduce((soma, criterio) => soma + criterio.points, 0);

const RedacaoUfu = () => (
    <>
        <p className="text-body-secondary mb-3">{redacaoUfu.lead}</p>
        <div className="alert alert-info d-flex flex-wrap align-items-center justify-content-between gap-2"><span>Pratique a redação UFU com material de apoio, correção por IA e histórico na sua conta. Exclusivo Premium.</span><Link to="/redacao/ufu" className="btn btn-primary btn-sm">Treinar redação UFU</Link></div>
        <div className="row g-3 mb-4">
            {redacaoUfu.facts.map((fato) => (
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
                        <ul className="small mb-3">
                            {redacaoUfu.format.map((item) => <li key={item} className="mb-1">{item}</li>)}
                        </ul>
                        <h2 className="h6 mb-2">Gêneros que podem ser cobrados</h2>
                        <div className="d-flex flex-wrap gap-2">
                            {redacaoUfu.genres.map((genero) => <span key={genero} className="badge rounded-pill bg-body-tertiary text-body border">{genero}</span>)}
                        </div>
                    </div>
                </article>
            </div>
            <div className="col-lg-6">
                <article className="card border-0 shadow-sm h-100">
                    <div className="card-body">
                        <h2 className="h6 mb-2">Critérios de correção</h2>
                        <ul className="list-unstyled small mb-0">
                            {redacaoUfu.criteria.map((criterio) => (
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
                <ul className="small mb-0">
                    {redacaoUfu.zero.map((item) => <li key={item} className="mb-1">{item}</li>)}
                </ul>
            </div>
        </article>
        <p className="small text-body-secondary mb-4">
            <i className="bi bi-info-circle me-2" aria-hidden="true"></i>{redacaoUfu.source}{' '}
            <a href={redacaoUfu.editalUrl} target="_blank" rel="noopener noreferrer">Ler o edital<i className="bi bi-box-arrow-up-right ms-1" aria-hidden="true"></i></a>
        </p>
        <h2 className="h5 mb-1">Temas anteriores</h2>
        <p className="small text-body-secondary mb-3">{redacaoUfu.noEssayYears} Em cada situação, veja a proposta completa e uma redação exemplo no Aprova UFU.</p>
        <div className="row g-3">
            {edicoes.map((edicao) => (
                <div key={edicao.id} className="col-lg-6">
                    <article className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                                <h3 className="h6 mb-0">{edicao.title}</h3>
                                <a href={edicao.url} target="_blank" rel="noopener noreferrer" className="small">Caderno oficial<i className="bi bi-box-arrow-up-right ms-1" aria-hidden="true"></i></a>
                            </div>
                            <ul className="list-unstyled small mb-0">
                                {edicao.proposals.map((proposta) => (
                                    <li key={proposta.situation} className="py-2 border-top">
                                        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
                                            <strong>Situação {proposta.situation} · {proposta.genre}</strong>
                                            <Link to={`/redacao/ufu/${edicao.period}-situacao-${proposta.situation.toLowerCase()}`} className="btn btn-primary btn-sm me-2 mb-1">Treinar este tema</Link><a href={urlRedacaoAprovaUfu(edicao.period, proposta.situation)} target="_blank" rel="noopener noreferrer" className="btn btn-outline-primary btn-sm">Proposta e exemplo<i className="bi bi-box-arrow-up-right ms-1" aria-hidden="true"></i></a>
                                        </div>
                                        <span className="text-body-secondary">{proposta.theme}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </article>
                </div>
            ))}
        </div>
    </>
);

export default RedacaoUfu;
