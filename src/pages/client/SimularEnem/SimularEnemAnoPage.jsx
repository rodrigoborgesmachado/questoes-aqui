import { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { PremiumModal } from '../../../components/client/Assinatura/PremiumConvite';
import ConfirmModal from '../../../components/common/Modals/ConfirmModal/ConfirmModal';
import Seo from '../../../components/common/Seo/Seo';
import redacaoEnem from '../../../data/enem/redacaoEnem';
import provasEnemApi from '../../../services/apiServices/provasEnemApi';
import redacoesApi from '../../../services/apiServices/redacoesApi';
import simuladosEnemApi from '../../../services/apiServices/simuladosEnemApi';
import { selectIsPremium } from '../../../services/redux/assinaturaSlice';
import { codigoBloqueio } from '../../../utils/assinatura';
import { getLoginUrl } from '../../../utils/functions';
import { redacaoError } from '../../../utils/redacao';
import { corPadrao, coresRegulares, descreverEtapa, etapaEnemUrl, formatarLimite, LINGUAS, linguasDisponiveis, montarEtapas } from '../../../utils/simuladoEnem';
import ResultadoEnem from './ResultadoEnem';

const situacoes = {
    pendente: ['Pendente', 'bg-body-secondary text-body border'],
    andamento: ['Em andamento', 'text-bg-warning'],
    concluida: ['Concluída', 'text-bg-success'],
};

const mensagemErro = (error) => error?.response?.data?.message || 'Não foi possível concluir. Confira sua conexão e tente novamente.';
const formatarData = (value) => new Date(`${value}${/Z$|[+-]\d\d:\d\d$/.test(value) ? '' : 'Z'}`).toLocaleDateString('pt-BR');

export default function SimularEnemAnoPage() {
    const ano = Number(useParams().ano);
    const [params, setParams] = useSearchParams();
    const tentativaId = params.get('tentativa');
    const navigate = useNavigate();
    const location = useLocation();
    const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
    const isPremium = useSelector(selectIsPremium);
    const [dados, setDados] = useState(undefined);
    const [tentativas, setTentativas] = useState([]);
    const [simulado, setSimulado] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [preparo, setPreparo] = useState(null);
    const [confirmarNova, setConfirmarNova] = useState(false);
    const [bloqueio, setBloqueio] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(location.state?.aviso || '');
    const lock = useRef(false);
    const tema = redacaoEnem.editions.find((item) => item.period === String(ano))?.proposals[0].theme;

    const carregar = useCallback(async () => {
        const anos = await simuladosEnemApi.anos();
        const lista = isAuthenticated ? await simuladosEnemApi.listar(ano) : [];
        const id = lista.find((item) => item.id === tentativaId)?.id ?? lista[0]?.id;
        return { dados: anos.find((item) => item.ano === ano) ?? null, lista, simulado: id ? await simuladosEnemApi.obter(id) : null };
    }, [ano, isAuthenticated, tentativaId]);

    const aplicar = (resultado) => {
        setDados(resultado.dados);
        setTentativas(resultado.lista);
        setSimulado(resultado.simulado);
    };

    useEffect(() => {
        let active = true;
        carregar().then((resultado) => active && aplicar(resultado))
            .catch((falha) => active && setError(mensagemErro(falha)))
            .finally(() => active && setCarregando(false));
        return () => { active = false; };
    }, [carregar]);

    const executar = async (acao, traduzir = mensagemErro) => {
        if (lock.current) return;
        lock.current = true;
        setBusy(true);
        setError('');
        try {
            await acao();
        } catch (falha) {
            if (codigoBloqueio(falha)) setBloqueio('simulado');
            else setError(traduzir(falha));
        } finally {
            lock.current = false;
            setBusy(false);
        }
    };

    const preparar = (etapa) => {
        if (!isAuthenticated) {
            navigate(getLoginUrl(location.pathname));
            return;
        }
        if (!isPremium) {
            setBloqueio('simulado');
            return;
        }
        if (etapa === 'redacao') {
            setPreparo({ etapa, linguas: [], cores: [], lingua: '', cor: '' });
            return;
        }
        executar(async () => {
            const resposta = await provasEnemApi.getCadernos(etapa === 'dia1' ? dados.codigoProvaDia1 : dados.codigoProvaDia2);
            const posicoes = resposta.object || [];
            const cores = coresRegulares(posicoes);
            if (cores.length === 0) throw new Error('cadernos');
            const linguas = linguasDisponiveis(posicoes);
            setPreparo({ etapa, linguas, cores, lingua: linguas.length === 1 ? linguas[0] : '', cor: corPadrao(cores) });
        });
    };

    const iniciar = () => executar(async () => {
        const atual = simulado ?? await simuladosEnemApi.criar(ano);
        if (!simulado) setSimulado(atual);
        await simuladosEnemApi.iniciar(atual.id, preparo.etapa, { lingua: preparo.lingua || null, cor: preparo.cor || null });
        navigate(etapaEnemUrl(ano, atual.id, preparo.etapa));
    });

    const novaTentativa = () => {
        setConfirmarNova(false);
        executar(async () => {
            const nova = await simuladosEnemApi.criar(ano, true);
            setPreparo(null);
            setSimulado(nova);
            setTentativas(await simuladosEnemApi.listar(ano));
            setParams({ tentativa: nova.id });
        });
    };

    const corrigir = (redacaoId) => executar(async () => {
        const redacao = await redacoesApi.obter(redacaoId);
        await redacoesApi.corrigir(redacaoId, redacao.versao);
        aplicar(await carregar());
    }, redacaoError);

    if (carregando) return <p role="status">Carregando o simulado…</p>;

    const voltar = <Link to="/enem/simular" className="link-secondary small d-inline-block mb-3"><i className="bi bi-arrow-left me-1" aria-hidden="true"></i>Todos os anos</Link>;
    if (!dados) {
        return <>{voltar}<div className="alert alert-warning" role="alert">{error || 'O Enem desse ano ainda não está disponível para simular.'}</div></>;
    }

    const etapas = montarEtapas(dados, simulado);
    const emAndamento = etapas.find((item) => item.situacao === 'andamento');
    const iniciou = etapas.some((item) => item.situacao !== 'pendente');

    return (
        <>
            <Seo title={`Simular o Enem ${ano}`} description={`Faça o Enem ${ano} completo: os dois dias de prova, a redação e a nota estimada por área, com a média geral.`} />
            <PremiumModal motivo={bloqueio} onClose={() => setBloqueio(null)} />
            <ConfirmModal isOpen={confirmarNova} title="Começar uma nova tentativa" message="As três etapas recomeçam do zero. O resultado da tentativa atual continua guardado nesta página." yesLabel="Começar" noLabel="Cancelar" onYes={novaTentativa} onNo={() => setConfirmarNova(false)} />
            {voltar}
            <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
                <div>
                    <h1 className="h3 mb-1">Enem {ano}</h1>
                    <p className="text-body-secondary mb-0">Faça as etapas na ordem que preferir, em dias diferentes se quiser. Depois de iniciada, a etapa não pausa.</p>
                </div>
                {iniciou && !emAndamento && <button type="button" className="btn btn-outline-primary" disabled={busy} onClick={() => setConfirmarNova(true)}>Nova tentativa</button>}
            </div>
            {error && <div className="alert alert-danger" role="alert">{error}</div>}

            {simulado && iniciou && <ResultadoEnem simulado={simulado} />}

            <div className="row g-3">
                {etapas.map((item) => {
                    const { titulo, conteudo } = descreverEtapa(item.etapa, ano);
                    const [situacao, classe] = situacoes[item.situacao];
                    const aberto = preparo?.etapa === item.etapa && item.situacao === 'pendente';
                    const corrigivel = item.situacao === 'concluida' && ['rascunho', 'corrigindo'].includes(item.statusRedacao);
                    return (
                        <div key={item.etapa} className="col-lg-4">
                            <section className="card border-0 shadow-sm h-100" aria-label={titulo}>
                                <div className="card-body d-flex flex-column p-4">
                                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                                        <h2 className="h5 mb-0">{titulo}</h2>
                                        <span className={`badge rounded-pill ${classe}`}>{situacao}</span>
                                    </div>
                                    <p className="mb-1">{item.etapa === 'redacao' ? tema : conteudo}</p>
                                    <p className="small text-body-secondary">{item.etapa === 'redacao' ? conteudo : '90 questões'} · {formatarLimite(item.limiteSegundos)}</p>
                                    {aberto && (
                                        <div className="border-top pt-3 mb-3">
                                            {preparo.linguas.length > 1 && (
                                                <fieldset className="mb-3">
                                                    <legend className="form-label fs-6">Língua estrangeira</legend>
                                                    {preparo.linguas.map((lingua) => (
                                                        <div key={lingua} className="form-check form-check-inline">
                                                            <input id={`lingua-${lingua}`} type="radio" name="lingua" className="form-check-input" checked={preparo.lingua === lingua} onChange={() => setPreparo({ ...preparo, lingua })} />
                                                            <label htmlFor={`lingua-${lingua}`} className="form-check-label">{LINGUAS[lingua]}</label>
                                                        </div>
                                                    ))}
                                                </fieldset>
                                            )}
                                            {preparo.linguas.length === 1 && <p className="small mb-3">Língua estrangeira desta prova: <strong>{LINGUAS[preparo.linguas[0]]}</strong>.</p>}
                                            {preparo.cores.length > 1 && (
                                                <div className="mb-3">
                                                    <label htmlFor="cor-caderno" className="form-label">Cor do caderno</label>
                                                    <select id="cor-caderno" className="form-select" value={preparo.cor} onChange={(event) => setPreparo({ ...preparo, cor: event.target.value })}>
                                                        {preparo.cores.map((cor) => <option key={cor.cor} value={cor.cor}>{cor.cor.charAt(0)}{cor.cor.slice(1).toLowerCase()}</option>)}
                                                    </select>
                                                </div>
                                            )}
                                            <p className="small text-body-secondary mb-0">O relógio começa agora e não para, mesmo se você fechar a página. O que você fizer fica salvo. Ao acabar o tempo, a etapa é encerrada.</p>
                                        </div>
                                    )}
                                    <div className="d-flex flex-wrap gap-2 mt-auto">
                                        {item.situacao === 'pendente' && !aberto && <button type="button" className="btn btn-primary" disabled={busy || Boolean(emAndamento)} onClick={() => preparar(item.etapa)}>{!isPremium && <i className="bi bi-lock-fill me-1" title="Exclusivo do Premium" aria-hidden="true"></i>}{item.etapa === 'redacao' ? 'Fazer a redação' : 'Fazer a prova'}</button>}
                                        {aberto && <>
                                            <button type="button" className="btn btn-primary" disabled={busy || (preparo.linguas.length > 1 && !preparo.lingua)} onClick={iniciar}>{busy ? 'Iniciando…' : 'Iniciar agora'}</button>
                                            <button type="button" className="btn btn-outline-secondary" disabled={busy} onClick={() => setPreparo(null)}>Cancelar</button>
                                        </>}
                                        {item.situacao === 'andamento' && <Link to={etapaEnemUrl(ano, simulado.id, item.etapa)} className="btn btn-primary">Continuar</Link>}
                                        {item.codigoSimulado && <Link to={`/simulados/resultado/${item.codigoSimulado}`} className="btn btn-outline-primary">Ver respostas</Link>}
                                        {item.statusRedacao === 'corrigida' && <Link to={`/redacao/enem/${ano}?tentativa=${encodeURIComponent(item.redacaoId)}`} className="btn btn-outline-primary">Ver correção</Link>}
                                        {corrigivel && <button type="button" className="btn btn-primary" disabled={busy} onClick={() => corrigir(item.redacaoId)}>{busy ? 'Avaliando sua redação…' : 'Receber correção por IA'}</button>}
                                        {item.situacao === 'concluida' && item.statusRedacao === 'em_branco' && <p className="small text-body-secondary mb-0">Redação entregue em branco: vale zero, como no Enem.</p>}
                                    </div>
                                </div>
                            </section>
                        </div>
                    );
                })}
            </div>

            {tentativas.length > 1 && (
                <section className="mt-4" aria-labelledby="tentativas-enem">
                    <h2 id="tentativas-enem" className="h5 mb-3">Suas tentativas no Enem {ano}</h2>
                    <div className="list-group">
                        {tentativas.map((item) => (
                            <button key={item.id} type="button" className={`list-group-item list-group-item-action d-flex flex-wrap justify-content-between gap-2 ${item.id === simulado?.id ? 'active' : ''}`} aria-current={item.id === simulado?.id ? 'true' : undefined} disabled={busy} onClick={() => { setPreparo(null); setParams({ tentativa: item.id }); }}>
                                <span>Começada em {formatarData(item.created)}</span>
                                <span>{item.concluido ? 'Concluída' : `${item.etapas.filter((etapa) => etapa.situacao === 'concluida').length} de 3 etapas`}</span>
                            </button>
                        ))}
                    </div>
                </section>
            )}
        </>
    );
}
