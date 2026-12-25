import React from 'react';
import { cardsEdicoes, iconeLink, linkPrincipal, proximasEdicoes } from '../../../../utils/exames';
import { formatarDataProcesso } from '../../../../utils/vestibularUfu';

export const DestaquesExame = ({ destaques }) => (
    <dl className="row g-3 mb-4">
        {destaques.map(([nome, valor]) => (
            <div key={nome} className="col-6 col-lg-3">
                <div className="card border-0 shadow-sm h-100">
                    <div className="card-body py-3">
                        <dt className="small fw-normal text-body-secondary">{nome}</dt>
                        <dd className="fw-semibold mb-0">{valor}</dd>
                    </div>
                </div>
            </div>
        ))}
    </dl>
);

const Aviso = ({ children }) => <p className="small text-body-secondary mb-3"><i className="bi bi-info-circle me-2" aria-hidden="true"></i>{children}</p>;

export const EdicoesExame = ({ conteudo }) => (
    <>
        {proximasEdicoes(conteudo.calendario).length > 0 && <Aviso>{conteudo.avisoCalendario}</Aviso>}
        {conteudo.avisoEdicoes && <Aviso>{conteudo.avisoEdicoes}</Aviso>}
        <div className="row g-3">
            {cardsEdicoes(conteudo).map((edicao) => (
                <div key={edicao.titulo} className="col-lg-6">
                    <article className="card border-0 shadow-sm h-100">
                        <div className="card-body d-flex flex-column">
                            <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                                <h2 className="h6 mb-0">{edicao.titulo}</h2>
                                <span className={`badge rounded-pill ${edicao.situacao ? 'text-bg-success' : 'text-bg-secondary'}`}>{edicao.situacao || 'Encerrado'}</span>
                            </div>
                            {edicao.resumo && <p className="small text-body-secondary mb-3">{edicao.resumo}</p>}
                            {edicao.datas.length > 0 && (
                                <ul className="list-unstyled small mb-3">
                                    {edicao.datas.map((data) => (
                                        <li key={data.label} className="d-flex justify-content-between gap-3 py-1 border-bottom">
                                            <span><i className="bi bi-calendar-event me-2 text-body-secondary" aria-hidden="true"></i>{data.label}</span>
                                            <strong className="text-end">{formatarDataProcesso(data)}</strong>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            <div className="d-flex flex-wrap gap-2 mt-auto">
                                {edicao.links.filter((link) => !linkPrincipal(link)).map((link) => (
                                    <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" className="btn btn-outline-secondary btn-sm" aria-label={`${link.label} – ${edicao.titulo}`}>
                                        <i className={`bi ${iconeLink(link)} me-1`} aria-hidden="true"></i>{link.label}
                                    </a>
                                ))}
                                {edicao.links.filter(linkPrincipal).map((link) => (
                                    <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" className="btn btn-outline-primary btn-sm" aria-label={`${link.label} – ${edicao.titulo}`}>
                                        {link.label}<i className="bi bi-box-arrow-up-right ms-1" aria-hidden="true"></i>
                                    </a>
                                ))}
                            </div>
                        </div>
                    </article>
                </div>
            ))}
        </div>
    </>
);

const CardsTexto = ({ itens }) => (
    <div className="row g-3">
        {itens.map(([titulo, texto]) => (
            <div key={titulo} className="col-lg-6">
                <article className="card border-0 shadow-sm h-100">
                    <div className="card-body">
                        <h3 className="h6 mb-2">{titulo}</h3>
                        <p className="small text-body-secondary mb-0">{texto}</p>
                    </div>
                </article>
            </div>
        ))}
    </div>
);

export const FuncionamentoExame = ({ conteudo }) => (
    <>
        <h2 className="h5 mb-3">Como funciona o exame</h2>
        <CardsTexto itens={conteudo.comoFunciona} />
        <h2 className="h5 mt-4 mb-3">Dúvidas comuns</h2>
        <CardsTexto itens={conteudo.duvidas} />
    </>
);
