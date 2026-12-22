import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { setLoading } from '../../../../services/redux/loadingSlice';
import questoesApi from '../../../../services/apiServices/questoesApi';
import respostasQuestoesApi from '../../../../services/apiServices/respostasQuestoesApi';
import simuladoApi from '../../../../services/apiServices/simuladoApi';
import QuestionView from '../../../../components/client/QuestionView/QuestionView';
import ConfirmModal from '../../../../components/common/Modals/ConfirmModal/ConfirmModal';
import { registrarEvento } from '../../../../services/analytics';
import { selectIsPremium } from '../../../../services/redux/assinaturaSlice';
import { selectUserCode } from '../../../../services/redux/authSlice';
import PremiumConvite, { PremiumModal } from '../../../../components/client/Assinatura/PremiumConvite';
import { codigoBloqueio } from '../../../../utils/assinatura';
import provasEnemApi from '../../../../services/apiServices/provasEnemApi';
import { corPadrao, coresRegulares, LINGUAS, linguasDisponiveis, montarOrdem, numerarQuestao, temLinguagens } from '../../../../utils/simuladoEnem';
import { obterAndamento, proximaPagina, removerAndamento, salvarAndamento, salvarTempoAndamento } from '../../../../utils/simuladoAndamento';
import { montarResposta } from '../../../../utils/simuladoResultado';

const formatTime = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

const SimuladoPage = () => {
    const { provaId } = useParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const startedAt = useRef(0);
    const questaoStartedAt = useRef(0);
    const userCode = useSelector(selectUserCode);
    const [salvo] = useState(() => obterAndamento(userCode, provaId));
    const [page, setPage] = useState(() => proximaPagina(salvo));
    const [questao, setQuestao] = useState(null);
    const [total, setTotal] = useState(0);
    const [respostas, setRespostas] = useState(salvo?.respostas ?? []);
    const [elapsed, setElapsed] = useState(salvo?.tempo ?? 0);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [isFinishing, setIsFinishing] = useState(false);
    const [bloqueio, setBloqueio] = useState(null);
    const [enem, setEnem] = useState(undefined);
    const [posicoes, setPosicoes] = useState([]);
    const [escolha, setEscolha] = useState({ lingua: '', cor: '' });
    const [ordem, setOrdem] = useState(null);
    const isPremium = useSelector(selectIsPremium);
    const isBloqueado = useSelector((state) => state.assinatura.carregada) && !isPremium;
    const isIniciado = enem === null || ordem !== null;
    const cores = coresRegulares(posicoes);
    const linguas = temLinguagens(enem) ? linguasDisponiveis(posicoes) : [];

    useEffect(() => {
        const semEnem = () => {
            // Sem os cadernos, a ordem das questões seria outra e o progresso salvo não serviria.
            if (salvo?.escolha) {
                toast.error('Não foi possível retomar o simulado. Seu progresso continua salvo; tente novamente.');
                navigate('/', { replace: true });
                return;
            }
            setEnem(null);
        };
        const fetchEnem = async () => {
            if (salvo && !salvo.escolha) {
                setEnem(null);
                return;
            }
            try {
                const [response, cadernos] = await Promise.all([provasEnemApi.getByProva(provaId), provasEnemApi.getCadernos(provaId)]);
                const lista = cadernos.success ? cadernos.object || [] : [];
                if (!response.success || !response.object || lista.length === 0) {
                    semEnem();
                    return;
                }
                const linguasProva = temLinguagens(response.object) ? linguasDisponiveis(lista) : [];
                setPosicoes(lista);
                setEscolha(salvo?.escolha ?? { lingua: linguasProva.length === 1 ? linguasProva[0] : '', cor: corPadrao(coresRegulares(lista)) });
                if (salvo) {
                    setOrdem(montarOrdem(lista, salvo.escolha.cor, linguasProva.length > 0 ? salvo.escolha.lingua : null));
                }
                setEnem(response.object);
            } catch {
                semEnem();
            }
        };
        fetchEnem();
    }, [provaId, salvo, navigate]);

    useEffect(() => {
        if (!isIniciado) {
            return undefined;
        }
        startedAt.current = Date.now() - (salvo?.tempo ?? 0) * 1000;
        const timer = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt.current) / 1000)), 1000);
        return () => clearInterval(timer);
    }, [isIniciado, salvo]);

    useEffect(() => {
        if (isPremium && elapsed > 0 && elapsed % 5 === 0) {
            salvarTempoAndamento(userCode, provaId, elapsed);
        }
    }, [elapsed, isPremium, provaId, userCode]);

    const iniciar = () => {
        const lista = montarOrdem(posicoes, escolha.cor, linguas.length > 0 ? escolha.lingua : null);
        if (lista.length === 0) {
            toast.warn('Não há questões nesse caderno.');
            return;
        }
        setOrdem(lista);
        setPage(1);
    };

    const finish = async (lista) => {
        setIsConfirmOpen(false);
        if (lista.length === 0) {
            toast.info('Nenhuma questão respondida. Simulado encerrado.');
            navigate('/simulados', { replace: true });
            return;
        }
        setIsFinishing(true);
        dispatch(setLoading(true));
        try {
            const response = await simuladoApi.create({
                respostas: JSON.stringify(lista),
                codigoProva: Number(provaId),
                tempo: Math.floor((Date.now() - startedAt.current) / 1000),
                ...(enem && { linguaEstrangeira: linguas.length > 0 ? escolha.lingua : null, corCaderno: escolha.cor }),
            });
            if (!response.success) {
                toast.error('Erro ao salvar o simulado.');
                setIsFinishing(false);
                return;
            }
            removerAndamento(userCode, provaId);
            simuladoApi.sendReportEmail(response.object.codigo).catch(() => {});
            registrarEvento('finalizar_simulado', { prova: questao?.prova?.nomeProva || provaId, percentual_acerto: Math.round((lista.filter((item) => item.certa === '1').length / lista.length) * 100) });
            toast.success('Simulado finalizado!');
            navigate(`/simulados/resultado/${response.object.codigo}`, { replace: true });
        } catch (error) {
            setIsFinishing(false);
            if (codigoBloqueio(error)) {
                setBloqueio('simulado');
                return;
            }
            toast.error('Erro ao salvar o simulado.');
        } finally {
            dispatch(setLoading(false));
        }
    };

    useEffect(() => {
        if (isFinishing || !isPremium || !isIniciado) {
            return;
        }
        const fetchQuestao = async () => {
            dispatch(setLoading(true));
            try {
                const item = ordem?.[page - 1];
                const response = await questoesApi.getPaginated(item ? { page: 1, quantity: 1, anexos: true, id: item.codigoQuestao } : { page, quantity: 1, anexos: true, codigoProva: provaId });
                if (response.success && response.object?.length > 0) {
                    setQuestao(item ? numerarQuestao(response.object[0], item.posicao) : response.object[0]);
                    questaoStartedAt.current = Date.now();
                    setTotal(ordem ? ordem.length : response.total || 0);
                    if (page === 1) {
                        registrarEvento('iniciar_simulado', { prova: response.object[0].prova?.nomeProva || provaId });
                    }
                } else if (page === 1) {
                    toast.warn('Esta prova não possui questões.');
                    navigate('/provas', { replace: true });
                }
            } catch {
                toast.error('Erro ao buscar a questão.');
            } finally {
                dispatch(setLoading(false));
            }
        };
        fetchQuestao();
    }, [page, provaId, isFinishing, isPremium, isIniciado, ordem, dispatch, navigate]);

    const handleSelect = async (resposta) => {
        const tempo = Math.round((Date.now() - questaoStartedAt.current) / 1000);
        dispatch(setLoading(true));
        try {
            const response = await respostasQuestoesApi.validaResposta(resposta.codigo);
            if (!response.success) {
                toast.error('Erro ao registrar a resposta.');
                return;
            }
            const certa = response.object?.certa;
            const correta = certa === '1' ? resposta : (await respostasQuestoesApi.getRespostaCorreta(questao.Id).catch(() => null))?.object;
            const lista = [...respostas.filter((item) => item.codigoQuestao !== questao.Id), montarResposta({ questao, codigoMarcada: resposta.codigo, codigoCorreta: correta?.codigo, certa, tempo })];
            setRespostas(lista);
            salvarAndamento(userCode, provaId, {
                nomeProva: questao.prova?.nomeProva || 'Simulado',
                total,
                tempo: Math.floor((Date.now() - startedAt.current) / 1000),
                escolha: enem ? escolha : null,
                respostas: lista,
            });
            if (page >= total) {
                await finish(lista);
            } else {
                setPage(page + 1);
            }
        } catch {
            toast.error('Erro ao registrar a resposta.');
        } finally {
            dispatch(setLoading(false));
        }
    };

    const progress = total > 0 ? (respostas.length / total) * 100 : 0;

    if (isBloqueado) {
        return (
            <div className="mx-auto card border-0 shadow-sm" style={{ maxWidth: '600px' }}>
                <div className="card-body p-5">
                    <PremiumConvite motivo="simulado" />
                </div>
            </div>
        );
    }

    if (enem === undefined) {
        return null;
    }

    if (!isIniciado) {
        return (
            <div className="mx-auto card border-0 shadow-sm" style={{ maxWidth: '600px' }}>
                <div className="card-body p-4">
                    <span className="small text-body-secondary d-block">Simulado</span>
                    <h1 className="h4 mb-3">Enem {enem.ano} · {enem.dia}º dia</h1>
                    {linguas.length > 1 && (
                        <fieldset className="mb-3">
                            <legend className="form-label fs-6">Língua estrangeira</legend>
                            {linguas.map((lingua) => (
                                <div key={lingua} className="form-check form-check-inline">
                                    <input id={`lingua${lingua}`} type="radio" name="lingua" className="form-check-input" value={lingua} checked={escolha.lingua === lingua} onChange={() => setEscolha({ ...escolha, lingua })} />
                                    <label htmlFor={`lingua${lingua}`} className="form-check-label">{LINGUAS[lingua]}</label>
                                </div>
                            ))}
                        </fieldset>
                    )}
                    {linguas.length === 1 && <p className="mb-3">Língua estrangeira desta prova: <strong>{LINGUAS[linguas[0]]}</strong>.</p>}
                    {cores.length > 1 && (
                        <div className="mb-3">
                            <label htmlFor="corCaderno" className="form-label">Cor do caderno (opcional)</label>
                            <select id="corCaderno" className="form-select" value={escolha.cor} onChange={(event) => setEscolha({ ...escolha, cor: event.target.value })}>
                                {cores.map((item) => <option key={item.cor} value={item.cor}>{item.numeroCaderno ? `Caderno ${item.numeroCaderno} - ` : ''}{item.cor.charAt(0)}{item.cor.slice(1).toLowerCase()}</option>)}
                            </select>
                            <div className="form-text">As questões aparecem na ordem e com a numeração do caderno escolhido.</div>
                        </div>
                    )}
                    <p className="small text-body-secondary">No resultado você vê a nota estimada de cada área pela TRI, com os parâmetros do Inep. Questões não respondidas contam como erro na nota, como no Enem.</p>
                    <button type="button" className="btn btn-primary" onClick={iniciar} disabled={linguas.length > 1 && !escolha.lingua}>Iniciar simulado</button>
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto" style={{ maxWidth: '900px' }}>
            <PremiumModal motivo={bloqueio} onClose={() => setBloqueio(null)} />
            <ConfirmModal
                isOpen={isConfirmOpen}
                title="Finalizar simulado"
                message={`Você respondeu ${respostas.length} de ${total} questões. Deseja finalizar agora? ${enem ? 'As questões não respondidas não entram no aproveitamento, mas contam como erro na nota do Enem.' : 'As questões não respondidas não entram no resultado.'}`}
                yesLabel="Finalizar"
                noLabel="Continuar"
                onYes={() => finish(respostas)}
                onNo={() => setIsConfirmOpen(false)}
            />
            <div className="card border-0 shadow-sm mb-3">
                <div className="card-body d-flex flex-wrap justify-content-between align-items-center gap-3">
                    <div>
                        <span className="small text-body-secondary d-block">Simulado</span>
                        <strong>{questao?.prova?.nomeProva}</strong>
                    </div>
                    <div className="d-flex align-items-center gap-3">
                        <span className="badge rounded-pill bg-body border text-body px-3 py-2 fs-6">
                            <i className="bi bi-stopwatch me-1" aria-hidden="true"></i>{formatTime(elapsed)}
                        </span>
                        <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => setIsConfirmOpen(true)} disabled={isFinishing}>Finalizar</button>
                    </div>
                </div>
                <div className="px-3 pb-3">
                    <div className="d-flex justify-content-between small text-body-secondary mb-1">
                        <span>Questão {Math.min(page, total || 1)} de {total}</span>
                        <span>{respostas.length} respondidas</span>
                    </div>
                    <div className="progress client-progress" role="progressbar" aria-valuenow={respostas.length} aria-valuemin="0" aria-valuemax={total}>
                        <div className="progress-bar" style={{ width: `${progress}%` }}></div>
                    </div>
                </div>
            </div>

            {questao && (
                <div className="card border-0 shadow-sm">
                    <div className="card-body p-4">
                        <QuestionView questao={questao} disabled={isFinishing} onSelect={handleSelect} />
                        <p className="small text-body-secondary mt-4 mb-0">No simulado o resultado aparece só no final. Escolha uma alternativa para seguir.</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SimuladoPage;
