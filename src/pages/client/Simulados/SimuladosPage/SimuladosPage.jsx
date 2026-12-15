import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import PremiumConvite from '../../../../components/client/Assinatura/PremiumConvite';
import SimuladoLink from '../../../../components/client/SimuladoLink/SimuladoLink';
import StatCard from '../../../../components/client/StatCard/StatCard';
import TentativaEnemCard from '../../../../components/client/TentativaEnem/TentativaEnemCard';
import Pagination from '../../../../components/common/Pagination/Pagination';
import simuladoApi from '../../../../services/apiServices/simuladoApi';
import simuladosEnemApi from '../../../../services/apiServices/simuladosEnemApi';
import { selectIsPremium } from '../../../../services/redux/assinaturaSlice';
import { putDateOnPattern } from '../../../../utils/functions';
import { descreverEvolucao, formatarTempoProva, resumirSimulados, tentativasIniciadas } from '../../../../utils/meusSimulados';
import { formatarNota } from '../../../../utils/simuladoEnem';

const QUANTITY = 9;
const TENTATIVAS_VISIVEIS = 3;

const Aviso = ({ children, onRetry }) => (
    <div className="alert alert-warning" role="alert">{children} <button type="button" className="btn btn-link p-0" onClick={onRetry}>Tentar novamente</button></div>
);

const Carregando = ({ children }) => (
    <p role="status"><span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>{children}</p>
);

const SimuladoCard = ({ item }) => {
    const evolucao = descreverEvolucao(item);
    return (
        <article className="card border-0 shadow-sm h-100">
            <div className="card-body d-flex flex-column">
                <div className="d-flex justify-content-between align-items-start gap-3 mb-2">
                    <h3 className="h6 mb-0">{item.nomeProva || 'Simulado'}</h3>
                    <span className="fs-5 fw-semibold text-app-primary">{item.percentual}%</span>
                </div>
                <p className="small text-body-secondary mb-2">
                    {item.acertos} {item.acertos === 1 ? 'acerto' : 'acertos'} · {item.respondidas} de {item.totalQuestoes} respondidas
                    <br />
                    {formatarTempoProva(item.tempo)} · {putDateOnPattern(item.created)}
                </p>
                {evolucao && <p className={`small text-${evolucao.cor}-emphasis mb-2`}><i className={`bi ${evolucao.icone} me-1`} aria-hidden="true"></i>{evolucao.texto}</p>}
                <div className="d-flex flex-wrap gap-2 mt-auto pt-2">
                    <Link to={`/simulados/resultado/${item.codigo}`} className="btn btn-primary btn-sm" aria-label={`Ver resultado de ${item.nomeProva || 'simulado'}`}>Ver resultado</Link>
                    <SimuladoLink codigoProva={item.codigoProva} label="Refazer" cadeado className="btn btn-outline-primary btn-sm" />
                </div>
            </div>
        </article>
    );
};

const SimuladosPage = () => {
    const [page, setPage] = useState(1);
    const [tentativa, setTentativa] = useState(0);
    const [meus, setMeus] = useState({ status: 'loading' });
    const [enem, setEnem] = useState({ status: 'loading' });
    const [verTodas, setVerTodas] = useState(false);
    const isPremium = useSelector(selectIsPremium);
    const isBloqueado = useSelector((state) => state.assinatura.carregada) && !isPremium;

    useEffect(() => {
        let active = true;
        simuladoApi.getMeus({ page, quantity: QUANTITY })
            .then((response) => {
                if (!response.success) throw new Error(response.message);
                if (active) setMeus({ status: 'ready', dados: response.object, total: response.object.total });
            })
            .catch(() => active && setMeus((atual) => ({ ...atual, status: 'error' })));
        return () => { active = false; };
    }, [page, tentativa]);

    useEffect(() => {
        let active = true;
        simuladosEnemApi.listar(undefined, true)
            .then((lista) => active && setEnem({ status: 'ready', lista }))
            .catch(() => active && setEnem({ status: 'error' }));
        return () => { active = false; };
    }, [tentativa]);

    const tentarNovamente = () => {
        setMeus((atual) => ({ ...atual, status: 'loading' }));
        setEnem({ status: 'loading' });
        setTentativa((atual) => atual + 1);
    };

    const mudarPagina = (proxima) => {
        setMeus((atual) => ({ ...atual, status: 'loading' }));
        setPage(proxima);
        document.getElementById('outros-simulados')?.scrollIntoView({ block: 'start' });
    };

    const tentativas = enem.status === 'ready' ? tentativasIniciadas(enem.lista) : [];
    const visiveis = verTodas ? tentativas : tentativas.slice(0, TENTATIVAS_VISIVEIS);
    const simulados = meus.dados?.simulados ?? [];
    const resumo = meus.dados && enem.status === 'ready' ? resumirSimulados(meus.dados, enem.lista) : null;
    const totalPages = Math.ceil((meus.total || 0) / QUANTITY);

    return (
        <>
            <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
                <div>
                    <h1 className="h3 mb-1">Meus simulados</h1>
                    <p className="text-body-secondary mb-0">Continue o que você começou e acompanhe os seus resultados.</p>
                </div>
                <div className="d-flex flex-wrap gap-2">
                    <Link to="/enem/simular" className="btn btn-primary"><i className="bi bi-stopwatch me-1" aria-hidden="true"></i>Simular o Enem</Link>
                    <Link to="/provas" className="btn btn-outline-primary"><i className="bi bi-plus-lg me-1" aria-hidden="true"></i>Simular outra prova</Link>
                </div>
            </div>

            {isBloqueado && (
                <div className="alert alert-light border mb-4">
                    <PremiumConvite motivo="simulado" compacto />
                </div>
            )}

            {resumo && resumo.quantidade > 0 && (
                <div className="row g-3 mb-4">
                    <div className="col-sm-4"><StatCard icon="bi-stopwatch" label="Simulados" value={resumo.quantidade.toLocaleString('pt-BR')} /></div>
                    <div className="col-sm-4"><StatCard icon="bi-clock-history" label="Tempo de prova" value={resumo.tempo} /></div>
                    <div className="col-sm-4"><StatCard icon="bi-graph-up" label={resumo.melhorMedia ? `Melhor média, Enem ${resumo.melhorMedia.ano}` : 'Melhor média no Enem'} value={formatarNota(resumo.melhorMedia?.media)} /></div>
                </div>
            )}

            <section className="mb-5" aria-labelledby="enem-completo">
                <h2 id="enem-completo" className="h5 mb-3">Enem completo</h2>
                {enem.status === 'loading' && <Carregando>Carregando as suas tentativas…</Carregando>}
                {enem.status === 'error' && <Aviso onRetry={tentarNovamente}>Não foi possível carregar as suas tentativas do Enem.</Aviso>}
                {enem.status === 'ready' && tentativas.length === 0 && (
                    <div className="card border-0 shadow-sm">
                        <div className="card-body d-flex flex-wrap justify-content-between align-items-center gap-3 p-4">
                            <p className="mb-0">Faça os dois dias e a redação de um ano anterior e veja a sua nota estimada por área.</p>
                            <Link to="/enem/simular" className="btn btn-outline-primary">Escolher o ano</Link>
                        </div>
                    </div>
                )}
                <div className="row g-3">
                    {visiveis.map((item) => <div key={item.id} className="col-md-6 col-xl-4"><TentativaEnemCard tentativa={item} tentativas={enem.lista} /></div>)}
                </div>
                {tentativas.length > TENTATIVAS_VISIVEIS && <button type="button" className="btn btn-link px-0 mt-2" aria-expanded={verTodas} onClick={() => setVerTodas(!verTodas)}>{verTodas ? 'Mostrar menos' : `Ver todas as ${tentativas.length} tentativas`}</button>}
                {tentativas.length > 0 && <p className="small text-body-secondary mt-2 mb-0">As notas são estimativas, sem vínculo com o Inep. <Link to="/enem/como-a-nota-e-calculada">Veja como a nota é calculada</Link>.</p>}
            </section>

            <section aria-labelledby="outros-simulados" aria-busy={meus.status === 'loading'}>
                <h2 id="outros-simulados" className="h5 mb-1">Outros simulados</h2>
                {simulados.length > 0 && <p className="small text-body-secondary mb-3">O percentual considera só as questões respondidas.</p>}
                {meus.status === 'loading' && <Carregando>Carregando os simulados…</Carregando>}
                {meus.status === 'error' && <Aviso onRetry={tentarNovamente}>Não foi possível carregar os seus simulados.</Aviso>}
                {meus.status === 'ready' && meus.total === 0 && (
                    <div className="card border-0 shadow-sm mt-3">
                        <div className="card-body d-flex flex-wrap justify-content-between align-items-center gap-3 p-4">
                            <p className="mb-0">Você ainda não fez simulado de outras provas, como UFU, IFTM e OAB.</p>
                            <Link to="/provas" className="btn btn-outline-primary">Escolher uma prova</Link>
                        </div>
                    </div>
                )}
                {meus.status === 'ready' && (
                    <div className="row g-3">
                        {simulados.map((item) => <div key={item.codigo} className="col-md-6 col-xl-4"><SimuladoCard item={item} /></div>)}
                    </div>
                )}
                {totalPages > 1 && <div className="mt-4"><Pagination page={page} totalPages={totalPages} onPageChange={mudarPagina} /></div>}
            </section>
        </>
    );
};

export default SimuladosPage;
