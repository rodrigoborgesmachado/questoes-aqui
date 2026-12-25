import React from 'react';
import { proximasEdicoes } from '../../../../utils/exames';
import { formatarDataProcesso } from '../../../../utils/vestibularUfu';

const LinksOficiais = ({ titulo, links }) => (
    <div className="d-flex flex-wrap gap-2">
        {links.map((link) => (
            <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" className="btn btn-outline-secondary btn-sm" aria-label={`${link.label} – ${titulo}`}>
                {link.label}<i className="bi bi-box-arrow-up-right ms-1" aria-hidden="true"></i>
            </a>
        ))}
    </div>
);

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

const ConteudoExame = ({ conteudo }) => {
    const proximas = proximasEdicoes(conteudo.calendario);

    return (
        <div className="d-flex flex-column gap-4 mt-5">
            {conteudo.aprova && (
                <div className="alert alert-light border d-flex flex-wrap align-items-center justify-content-between gap-2 mb-0">
                    <span><i className="bi bi-mortarboard me-2" aria-hidden="true"></i>{conteudo.aprova.texto}</span>
                    <a href={conteudo.aprova.url} target="_blank" rel="noopener noreferrer" className="btn btn-outline-primary btn-sm">{conteudo.aprova.label}<i className="bi bi-box-arrow-up-right ms-2" aria-hidden="true"></i></a>
                </div>
            )}

            {proximas.length > 0 && (
                <section aria-labelledby="exame-datas">
                    <h2 id="exame-datas" className="h5 mb-3">Próximas datas</h2>
                    <div className="row g-3">
                        {proximas.map((edicao) => (
                            <div key={edicao.titulo} className="col-md-6 col-xl-4">
                                <div className="card border-0 shadow-sm h-100">
                                    <div className="card-body d-flex flex-column">
                                        <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                                            <h3 className="h6 mb-0">{edicao.titulo}</h3>
                                            <span className="badge rounded-pill text-bg-secondary">{edicao.situacao}</span>
                                        </div>
                                        <ul className="list-unstyled small mb-3">
                                            {edicao.datas.map((data) => (
                                                <li key={data.label} className="d-flex justify-content-between gap-3 py-1 border-bottom">
                                                    <span>{data.label}</span>
                                                    <strong className="text-end">{formatarDataProcesso(data)}</strong>
                                                </li>
                                            ))}
                                        </ul>
                                        <div className="mt-auto"><LinksOficiais titulo={edicao.titulo} links={edicao.links} /></div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <p className="small text-body-secondary mt-3 mb-0"><i className="bi bi-info-circle me-2" aria-hidden="true"></i>{conteudo.avisoCalendario}</p>
                </section>
            )}

            <section aria-labelledby="exame-como-funciona">
                <h2 id="exame-como-funciona" className="h5 mb-3">Como funciona o exame</h2>
                {conteudo.comoFunciona.map(([titulo, texto]) => (
                    <div key={titulo} className="mb-3">
                        <h3 className="h6 mb-1">{titulo}</h3>
                        <p className="text-body-secondary mb-0">{texto}</p>
                    </div>
                ))}
            </section>

            <section aria-labelledby="exame-edicoes">
                <h2 id="exame-edicoes" className="h5 mb-3">Editais, cadernos e gabaritos oficiais</h2>
                {conteudo.avisoEdicoes && <p className="small text-body-secondary"><i className="bi bi-info-circle me-2" aria-hidden="true"></i>{conteudo.avisoEdicoes}</p>}
                <ul className="list-group">
                    {conteudo.edicoes.map((edicao) => (
                        <li key={edicao.titulo} className="list-group-item d-flex flex-wrap justify-content-between align-items-center gap-2">
                            <div>
                                <div>{edicao.titulo}</div>
                                <div className="small text-body-secondary">{edicao.datas.map((data) => `${data.label}: ${formatarDataProcesso(data)}`).join(' · ')}</div>
                                {edicao.resumo && <div className="small text-body-secondary">{edicao.resumo}</div>}
                            </div>
                            <LinksOficiais titulo={edicao.titulo} links={edicao.links} />
                        </li>
                    ))}
                </ul>
            </section>

            <section aria-labelledby="exame-duvidas">
                <h2 id="exame-duvidas" className="h5 mb-3">Dúvidas comuns</h2>
                {conteudo.duvidas.map(([pergunta, resposta]) => (
                    <div key={pergunta} className="mb-3">
                        <h3 className="h6 mb-1">{pergunta}</h3>
                        <p className="text-body-secondary mb-0">{resposta}</p>
                    </div>
                ))}
            </section>
        </div>
    );
};

export default ConteudoExame;
