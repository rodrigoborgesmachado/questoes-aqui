import React, { lazy, Suspense, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { setLoading } from '../../../../services/redux/loadingSlice';
import provaApi from '../../../../services/apiServices/provaApi';
import publicQuestoesApi from '../../../../services/apiServices/publicQuestoesApi';
import Pagination from '../../../../components/common/Pagination/Pagination';
import Seo from '../../../../components/common/Seo/Seo';
import MateriaisApoio from '../../../../components/client/MateriaisApoio/MateriaisApoio';
import SimuladoLink from '../../../../components/client/SimuladoLink/SimuladoLink';
import { provaPath } from '../../../../utils/slug';
import { ABAS_UFU, abaUfu } from '../../../../utils/vestibularUfu';
import { ABAS_IFTM, abaIftm } from '../../../../utils/processoSeletivoIftm';
import tiposProva from './tiposProva';
import './ProvasPage.css';

const VestibularesUfu = lazy(() => import('./VestibularesUfu'));
const NotasCorteUfu = lazy(() => import('./NotasCorteUfu'));
const RedacaoUfu = lazy(() => import('./RedacaoUfu'));
const RedacaoEnem = lazy(() => import('./RedacaoEnem'));
const ABAS_ENEM = [{ id: 'provas', label: 'Provas', icone: 'bi-journal-bookmark' }, { id: 'redacao', label: 'Redação', icone: 'bi-pencil-square' }];
const ProcessosIftm = lazy(() => import('./ProcessosIftm'));
const NotasCorteIftm = lazy(() => import('./NotasCorteIftm'));

const seoDescription = 'Provas anteriores do ENEM, vestibulares e concursos organizadas por tipo e banca. Veja as questões, resolva em sequência ou faça um simulado.';

const QUANTITY = 12;

const ProvasPage = () => {
    const dispatch = useDispatch();
    const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
    const [searchParams, setSearchParams] = useSearchParams();
    const bancasFilter = searchParams.get('bancas') || '';
    const tiposFilter = searchParams.get('tipos') || '';
    const requestedPage = Number(searchParams.get('page'));
    const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
    const showTipos = !bancasFilter && !tiposFilter && !searchParams.get('todas') && !searchParams.get('page');
    const isUfu = tiposFilter === 'UFU';
    const isIftm = tiposFilter === 'IFTM';
    const isEnem = tiposFilter === 'ENEM';
    const aba = isUfu ? abaUfu(searchParams.get('aba')) : isIftm ? abaIftm(searchParams.get('aba')) : isEnem && searchParams.get('aba') === 'redacao' ? 'redacao' : 'provas';
    const [items, setItems] = useState([]);
    const [totalItens, setTotalItens] = useState(0);
    const [bancas, setBancas] = useState([]);
    const [tipos, setTipos] = useState([]);
    const totalPages = Math.ceil(totalItens / QUANTITY);

    useEffect(() => {
        if (showTipos) {
            return;
        }
        const fetchOptions = async () => {
            try {
                const [bancasResponse, tiposResponse] = await Promise.all([
                    provaApi.getAllBancas({ tipos: tiposFilter || undefined }),
                    provaApi.getAllTipos({ bancas: bancasFilter || undefined }),
                ]);
                setBancas(bancasResponse.object || []);
                setTipos(tiposResponse.object || []);
            } catch {
                toast.error('Erro ao buscar os filtros.');
            }
        };
        fetchOptions();
    }, [bancasFilter, tiposFilter, showTipos]);

    useEffect(() => {
        if (showTipos || aba !== 'provas') {
            return undefined;
        }
        const lifecycle = new AbortController();
        const fetchItems = async () => {
            dispatch(setLoading(true));
            try {
                const params = { page, quantity: QUANTITY, bancas: bancasFilter || undefined, tipos: tiposFilter || undefined };
                const response = isAuthenticated ? await provaApi.getPaginated(params) : await publicQuestoesApi.getProvasPaginated(params);
                if (!lifecycle.signal.aborted) {
                    setItems(response.object || []);
                    setTotalItens(response.total || 0);
                }
            } catch {
                if (!lifecycle.signal.aborted) {
                    toast.error('Erro ao buscar as provas.');
                }
            } finally {
                dispatch(setLoading(false));
            }
        };
        fetchItems();
        return () => { lifecycle.abort(); };
    }, [page, bancasFilter, tiposFilter, isAuthenticated, dispatch, showTipos, aba]);

    const handleFilterChange = (event) => {
        const { name, value } = event.target;
        setSearchParams((previous) => {
            const next = new URLSearchParams(previous);
            if (value) {
                next.set(name, value);
            } else {
                next.delete(name);
            }
            next.delete('page');
            if (name === 'tipos') {
                next.delete('aba');
            }
            if (next.get('bancas') || next.get('tipos')) {
                next.delete('todas');
            } else {
                next.set('todas', 'true');
            }
            return next;
        });
    };

    const handleAbaChange = (novaAba) => {
        setSearchParams((previous) => {
            const next = new URLSearchParams(previous);
            if (novaAba === 'provas') {
                next.delete('aba');
            } else {
                next.set('aba', novaAba);
            }
            next.delete('page');
            return next;
        });
    };

    const handlePageChange = (newPage) => {
        if (newPage > 0 && newPage <= totalPages) {
            setSearchParams((previous) => {
                const next = new URLSearchParams(previous);
                next.set('page', `${newPage}`);
                return next;
            });
        }
    };

    if (showTipos) {
        return (
            <>
                <Seo title="Provas anteriores" description={seoDescription} />
                <div className="mb-4">
                    <h1 className="h3 mb-1">Provas</h1>
                    <p className="text-body-secondary mb-0">Escolha um tipo de prova ou veja todas as provas disponíveis.</p>
                </div>
                <div className="row g-3">
                    {tiposProva.map((tipo) => (
                        <div key={tipo.descricao} className="col-sm-6 col-lg-4 col-xl-3">
                            <div className="card border-0 shadow-sm h-100 provas-tipo-card">
                                <div className="card-body d-flex align-items-center gap-3">
                                    <span className="client-icon-circle"><i className={`bi ${tipo.icone}`} aria-hidden="true"></i></span>
                                    <div>
                                        <Link to={`/provas?tipos=${encodeURIComponent(tipo.descricao)}`} className="h6 mb-1 d-block text-reset text-decoration-none stretched-link">{tipo.descricao}</Link>
                                        <p className="small text-body-secondary mb-0">{tipo.resumo}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                    <div className="col-sm-6 col-lg-4 col-xl-3">
                        <div className="card border-0 shadow-sm h-100 provas-tipo-card">
                            <div className="card-body d-flex align-items-center gap-3">
                                <span className="client-icon-circle"><i className="bi bi-collection" aria-hidden="true"></i></span>
                                <div>
                                    <Link to="/provas?todas=true" className="h6 mb-1 d-block text-reset text-decoration-none stretched-link">Todas as provas</Link>
                                    <p className="small text-body-secondary mb-0">Veja todas as provas, com filtros por banca e tipo.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </>
        );
    }

    const abasTipo = (isUfu || isIftm || isEnem) && (
        <>
            <ul className="nav nav-tabs flex-nowrap overflow-x-auto overflow-y-hidden mb-4">
                {(isUfu ? ABAS_UFU : isEnem ? ABAS_ENEM : ABAS_IFTM).map((item) => (
                    <li key={item.id} className="nav-item">
                        <button type="button" className={`nav-link text-nowrap ${aba === item.id ? 'active' : ''}`} aria-current={aba === item.id ? 'page' : undefined} onClick={() => handleAbaChange(item.id)}>
                            <i className={`bi ${item.icone} me-2`} aria-hidden="true"></i>{item.label}
                        </button>
                    </li>
                ))}
            </ul>
            {isEnem && <div className="alert alert-light border d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
                <span><i className="bi bi-stopwatch me-2" aria-hidden="true"></i>Faça o Enem completo de um ano: os dois dias, a redação e sua nota estimada por área, com a média geral.</span>
                <Link to="/enem/simular" className="btn btn-primary btn-sm">Simular o ano completo</Link>
            </div>}
            {isEnem && <div className="alert alert-light border d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
                <span><i className="bi bi-mortarboard me-2" aria-hidden="true"></i>Vai prestar o Enem? Prepare-se com o Aprova ENEM.</span>
                <a href="https://aprova-enem.sunsalesystem.com.br/?utm_source=questoesaqui&utm_medium=provas" target="_blank" rel="noopener noreferrer" className="btn btn-outline-primary btn-sm">Conhecer o Aprova ENEM<i className="bi bi-box-arrow-up-right ms-2" aria-hidden="true"></i></a>
            </div>}
            {!isEnem && <div className="alert alert-light border d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
                <span><i className="bi bi-mortarboard me-2" aria-hidden="true"></i>{isUfu ? 'Vai prestar o vestibular da UFU? Prepare-se com o Aprova UFU.' : 'Vai prestar o processo seletivo do IFTM? Prepare-se com o Aprova IF.'}</span>
                <a href={isUfu ? 'https://aprova-ufu.sunsalesystem.com.br/?utm_source=questoesaqui&utm_medium=provas' : 'https://aprova-if.sunsalesystem.com.br/?utm_source=questoesaqui&utm_medium=provas'} target="_blank" rel="noopener noreferrer" className="btn btn-outline-primary btn-sm">{isUfu ? 'Conhecer o Aprova UFU' : 'Conhecer o Aprova IF'}<i className="bi bi-box-arrow-up-right ms-2" aria-hidden="true"></i></a>
            </div>}
        </>
    );

    if (aba !== 'provas') {
        return (
            <>
                <Seo title="Provas anteriores" description={seoDescription} />
                <Link to="/provas" className="link-secondary small d-inline-block mb-3">
                    <i className="bi bi-arrow-left me-1" aria-hidden="true"></i>Tipos de prova
                </Link>
                <div className="mb-4">
                    <h1 className="h3 mb-1">{isUfu ? 'Provas da UFU' : isEnem ? 'Redação do Enem' : 'Provas do IFTM'}</h1>
                    <p className="text-body-secondary mb-0">{isUfu ? 'Vestibulares anteriores, notas de corte e redação da Universidade Federal de Uberlândia.' : isEnem ? 'Como a redação do Enem é corrigida, o que zera o texto e os temas das provas anteriores.' : 'Processos seletivos anteriores e notas de corte dos Cursos Técnicos Integrados do Instituto Federal do Triângulo Mineiro.'}</p>
                </div>
                {abasTipo}
                <Suspense fallback={<p role="status">Carregando...</p>}>
                    {isUfu && (aba === 'vestibulares' ? <VestibularesUfu /> : aba === 'redacao' ? <RedacaoUfu /> : <NotasCorteUfu />)}
                    {isIftm && (aba === 'processos' ? <ProcessosIftm /> : <NotasCorteIftm />)}
                    {isEnem && <RedacaoEnem />}
                </Suspense>
            </>
        );
    }

    return (
        <>
            <Seo title="Provas anteriores" description={seoDescription} />
            <Link to="/provas" className="link-secondary small d-inline-block mb-3">
                <i className="bi bi-arrow-left me-1" aria-hidden="true"></i>Tipos de prova
            </Link>
            <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
                <div>
                    <h1 className="h3 mb-1">Provas</h1>
                    <p className="text-body-secondary mb-0">Escolha uma prova para ver as questões, resolver ou fazer um simulado.</p>
                </div>
                <div className="d-flex flex-wrap gap-2">
                    <select name="bancas" className="form-select" value={bancasFilter} onChange={handleFilterChange} aria-label="Filtrar por banca">
                        <option value="">Todas as bancas</option>
                        {bancas.map((banca) => <option key={banca} value={banca}>{banca}</option>)}
                    </select>
                    <select name="tipos" className="form-select" value={tiposFilter} onChange={handleFilterChange} aria-label="Filtrar por tipo">
                        <option value="">Todos os tipos</option>
                        {tipos.map((tipo) => <option key={tipo} value={tipo}>{tipo}</option>)}
                    </select>
                </div>
            </div>

            {abasTipo}

            <div className="row g-3">
                {items.map((item) => {
                    const total = item.quantidadeQuestoesTotal || 0;
                    const resolvidas = item.quantidadeQuestoesResolvidas || 0;
                    const progress = total > 0 ? Math.round((resolvidas / total) * 100) : 0;
                    return (
                        <div key={item.Id} className="col-md-6 col-xl-4">
                            <div className="card border-0 shadow-sm h-100">
                                <div className="card-body d-flex flex-column">
                                    <div className="d-flex flex-wrap gap-1 mb-2">
                                        {item.tipoProvaAssociado?.map((tipo) => (
                                            <span key={tipo.tipoProva?.descricao} className="badge rounded-pill question-badge">{tipo.tipoProva?.descricao}</span>
                                        ))}
                                    </div>
                                    <h2 className="h6 mb-2">{item.nomeProva}</h2>
                                    <ul className="list-unstyled small text-body-secondary mb-3">
                                        {item.banca && <li><i className="bi bi-building me-2" aria-hidden="true"></i>{item.banca}</li>}
                                        {item.local && <li><i className="bi bi-geo-alt me-2" aria-hidden="true"></i>{item.local}</li>}
                                        {item.dataAplicacao && <li><i className="bi bi-calendar-event me-2" aria-hidden="true"></i>{item.dataAplicacao}</li>}
                                        <li><i className="bi bi-list-ol me-2" aria-hidden="true"></i>{total} questões</li>
                                    </ul>
                                    {isAuthenticated && (
                                        <div className="mb-3">
                                            <div className="d-flex justify-content-between small mb-1">
                                                <span>Seu progresso</span>
                                                <span>{resolvidas}/{total}</span>
                                            </div>
                                            <div className="progress client-progress" role="progressbar" aria-valuenow={progress} aria-valuemin="0" aria-valuemax="100">
                                                <div className="progress-bar" style={{ width: `${progress}%` }}></div>
                                            </div>
                                        </div>
                                    )}
                                    <div className="d-flex flex-wrap gap-2 mt-auto">
                                        <Link to={provaPath(item)} className="btn btn-outline-secondary btn-sm">Ver questões</Link>
                                        <Link to={`/praticar?codigoProva=${item.Id}`} className="btn btn-outline-primary btn-sm">Resolver</Link>
                                        <SimuladoLink codigoProva={item.Id} label="Simulado" cadeado className="btn btn-primary btn-sm" />
                                        <MateriaisApoio prova={item} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {items.length === 0 && <p className="text-body-secondary">Nenhuma prova encontrada.</p>}

            {totalPages > 1 && (
                <div className="d-flex justify-content-end mt-4">
                    <Pagination page={page} totalPages={totalPages} onPageChange={handlePageChange} />
                </div>
            )}
        </>
    );
};

export default ProvasPage;
