import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import QuestionView from '../../../components/client/QuestionView/QuestionView';
import BaseModal from '../../../components/common/Modals/BaseModal/BaseModal';
import ConfirmModal from '../../../components/common/Modals/ConfirmModal/ConfirmModal';
import { registrarEvento } from '../../../services/analytics';
import provasEnemApi from '../../../services/apiServices/provasEnemApi';
import questoesApi from '../../../services/apiServices/questoesApi';
import simuladoApi from '../../../services/apiServices/simuladoApi';
import simuladosEnemApi from '../../../services/apiServices/simuladosEnemApi';
import { alternarRevisao, avisoFinalizar, contarRespondidas, descreverEtapa, formatarRelogio, indiceInicial, mapearQuestoes, montarOrdem, numerarQuestao } from '../../../utils/simuladoEnem';
import MapaQuestoes from './MapaQuestoes';
import useRelogio from './useRelogio';

const lerGuardado = (chave) => {
    try { return JSON.parse(localStorage.getItem(chave)) || {}; } catch { return {}; }
};

const guardar = (chave, valor) => {
    try {
        if (Object.keys(valor).length > 0) localStorage.setItem(chave, JSON.stringify(valor));
        else localStorage.removeItem(chave);
    } catch { /* Sem armazenamento local, os dados seguem em memória. */ }
};

export default function EtapaProva({ ano, id, dados, anoUrl }) {
    const { etapa, codigoProva, cor, lingua } = dados.etapa;
    const chave = `simulado-enem:${id}:${etapa}`;
    const chaveMapa = `${chave}:mapa`;
    const navigate = useNavigate();
    const restante = useRelogio(dados.prazo);
    const pendentes = useRef(null);
    if (pendentes.current === null) pendentes.current = lerGuardado(chave);
    const questaoSalva = useRef(null);
    if (questaoSalva.current === null) questaoSalva.current = lerGuardado(chaveMapa).questao ?? 0;
    const fila = useRef(Promise.resolve());
    const encerrando = useRef(false);
    const [respostas, setRespostas] = useState(() => ({ ...dados.etapa.respostas, ...lerGuardado(chave) }));
    const [revisar, setRevisar] = useState(() => lerGuardado(chaveMapa).revisar ?? []);
    const [mapaAberto, setMapaAberto] = useState(false);
    const [ordem, setOrdem] = useState(null);
    const [indice, setIndice] = useState(0);
    const [questao, setQuestao] = useState(null);
    const [envio, setEnvio] = useState('salvo');
    const [error, setError] = useState('');
    const [retry, setRetry] = useState(0);
    const [confirmar, setConfirmar] = useState(false);
    const [finalizando, setFinalizando] = useState(false);
    const esgotado = restante === 0;
    const atual = ordem?.[indice];
    const questaoAtual = questao && questao.Id === atual?.codigoQuestao ? questao : null;
    const { titulo } = descreverEtapa(etapa, ano);

    const enviar = useCallback(() => {
        const envioAtual = fila.current.catch(() => {}).then(async () => {
            const lote = { ...pendentes.current };
            if (Object.keys(lote).length === 0) return;
            setEnvio('salvando');
            try {
                await simuladosEnemApi.responder(id, etapa, lote);
                for (const [codigo, valor] of Object.entries(lote)) if (pendentes.current[codigo] === valor) delete pendentes.current[codigo];
                guardar(chave, pendentes.current);
                setEnvio('salvo');
            } catch (falha) {
                setEnvio('falha');
                throw falha;
            }
        });
        fila.current = envioAtual;
        return envioAtual;
    }, [chave, etapa, id]);

    const finalizar = useCallback(async () => {
        if (encerrando.current) return;
        encerrando.current = true;
        setConfirmar(false);
        setFinalizando(true);
        setError('');
        try {
            // Com o tempo esgotado (409), vale o que já está salvo.
            await enviar().catch((falha) => { if (falha?.response?.status !== 409) throw falha; });
            const simulado = await simuladosEnemApi.finalizar(id, etapa);
            guardar(chave, {});
            guardar(chaveMapa, {});
            const codigo = simulado.etapas.find((item) => item.etapa === etapa)?.codigoSimulado;
            if (codigo) simuladoApi.sendReportEmail(codigo).catch(() => {});
            registrarEvento('finalizar_simulado', { prova: `Enem ${ano} ${etapa}` });
            navigate(anoUrl, { replace: true });
        } catch {
            encerrando.current = false;
            setFinalizando(false);
            setError('Não foi possível finalizar a prova. Suas respostas estão guardadas; confira a conexão e tente novamente.');
        }
    }, [ano, anoUrl, chave, chaveMapa, enviar, etapa, id, navigate]);

    useEffect(() => {
        let active = true;
        provasEnemApi.getCadernos(codigoProva).then((response) => {
            if (!active) return;
            const lista = montarOrdem(response.object || [], cor, lingua);
            if (lista.length === 0) throw new Error('ordem');
            setOrdem(lista);
            setIndice(indiceInicial(lista, { ...dados.etapa.respostas, ...pendentes.current }, questaoSalva.current));
            setError('');
        }).catch(() => active && setError('Não foi possível carregar a prova.'));
        enviar().catch(() => {});
        return () => { active = false; };
    }, [codigoProva, cor, lingua, dados, enviar, retry]);

    useEffect(() => {
        if (!atual) return undefined;
        let active = true;
        questoesApi.getPaginated({ page: 1, quantity: 1, anexos: true, id: atual.codigoQuestao }).then((response) => {
            if (!active) return;
            if (!response.success || !response.object?.length) throw new Error('questao');
            setQuestao(numerarQuestao(response.object[0], atual.posicao));
            setError('');
            window.scrollTo({ top: 0 });
        }).catch(() => active && setError('Não foi possível carregar a questão.'));
        return () => { active = false; };
    }, [atual, retry]);

    useEffect(() => {
        if (esgotado) finalizar();
    }, [esgotado, finalizar]);

    // Reenvia sozinho o que ficou pendente por falha de conexão.
    useEffect(() => {
        if (envio !== 'falha') return undefined;
        const timer = setTimeout(() => { enviar().catch(() => {}); }, 10000);
        return () => clearTimeout(timer);
    }, [envio, enviar]);

    const responder = (resposta) => {
        if (esgotado || encerrando.current) return;
        pendentes.current[atual.codigoQuestao] = resposta.codigo;
        guardar(chave, pendentes.current);
        setRespostas((atuais) => ({ ...atuais, [atual.codigoQuestao]: resposta.codigo }));
        enviar().catch(() => {});
    };

    const irPara = (proximo) => {
        questaoSalva.current = ordem[proximo].codigoQuestao;
        guardar(chaveMapa, { revisar, questao: questaoSalva.current });
        setMapaAberto(false);
        setError('');
        setIndice(proximo);
    };

    const marcar = () => {
        const proximas = alternarRevisao(revisar, atual.codigoQuestao);
        guardar(chaveMapa, { revisar: proximas, questao: atual.codigoQuestao });
        setRevisar(proximas);
    };

    const total = ordem?.length ?? 0;
    const respondidas = ordem ? contarRespondidas(ordem, respostas) : 0;
    const emBranco = total - respondidas;
    const marcada = Boolean(atual) && revisar.includes(atual.codigoQuestao);
    const bloqueada = finalizando || esgotado;
    const mapa = ordem && <MapaQuestoes areas={mapearQuestoes(ordem, respostas, revisar, etapa, ano)} indice={indice} disabled={bloqueada} onIr={irPara} />;
    const avisoTempo = restante <= 900;

    return (
        <div>
            <ConfirmModal isOpen={confirmar && !esgotado} title={`Finalizar o ${titulo}`} message={avisoFinalizar(emBranco, revisar.length)} yesLabel="Finalizar" noLabel="Continuar a prova" onYes={finalizar} onNo={() => setConfirmar(false)} />
            <BaseModal isOpen={mapaAberto && !bloqueada} title="Mapa de questões" onClose={() => setMapaAberto(false)}>{mapa}</BaseModal>
            <div className="card border-0 shadow-sm mb-3">
                <div className="card-body d-flex flex-wrap justify-content-between align-items-center gap-3">
                    <div>
                        <span className="small text-body-secondary d-block">Simulado do Enem {ano}</span>
                        <strong>{titulo}</strong>
                    </div>
                    <div className="d-flex flex-wrap align-items-center gap-2">
                        <span className={`badge rounded-pill border px-3 py-2 fs-6 ${avisoTempo ? 'text-bg-warning' : 'bg-body text-body'}`} role="timer" aria-label="Tempo restante"><i className="bi bi-stopwatch me-1" aria-hidden="true"></i>{formatarRelogio(restante)}</span>
                        <button type="button" className="btn btn-outline-primary btn-sm d-lg-none" disabled={bloqueada || !ordem} onClick={() => setMapaAberto(true)}><i className="bi bi-grid-3x3-gap me-1" aria-hidden="true"></i>Mapa</button>
                        <button type="button" className="btn btn-outline-danger btn-sm" disabled={finalizando || !ordem} onClick={() => setConfirmar(true)}>{finalizando ? 'Finalizando…' : 'Finalizar'}</button>
                    </div>
                </div>
                <div className="px-3 pb-3">
                    <div className="d-flex flex-wrap justify-content-between gap-2 small text-body-secondary mb-1">
                        <span>{respondidas} de {total} respondidas</span>
                        <span role="status">{{ salvo: 'Respostas salvas', salvando: 'Salvando…', falha: 'Sem conexão: respostas guardadas neste aparelho' }[envio]}</span>
                    </div>
                    <div className="progress client-progress" role="progressbar" aria-label="Questões respondidas" aria-valuenow={respondidas} aria-valuemin="0" aria-valuemax={total}>
                        <div className="progress-bar" style={{ width: `${total > 0 ? (respondidas / total) * 100 : 0}%` }}></div>
                    </div>
                </div>
            </div>
            {error && <div className="alert alert-danger" role="alert">{error} <button type="button" className="btn btn-link p-0" disabled={finalizando} onClick={() => (esgotado ? finalizar() : setRetry((valor) => valor + 1))}>Tentar novamente</button></div>}
            {atual && (
                <div className="row g-3">
                    <div className="col-lg-8">
                        {!questaoAtual && !error && <p role="status">Carregando a questão…</p>}
                        {questaoAtual && (
                            <div className="card border-0 shadow-sm">
                                <div className="card-body p-4">
                                    <QuestionView questao={questaoAtual} selectedCode={respostas[atual.codigoQuestao] ?? null} disabled={bloqueada} onSelect={responder} />
                                    <p className="small text-body-secondary mt-4 mb-0">Você pode trocar a resposta até finalizar. O gabarito aparece só no final.</p>
                                </div>
                            </div>
                        )}
                        <div className="d-flex flex-wrap justify-content-between gap-2 mt-3">
                            <button type="button" className="btn btn-outline-secondary" disabled={bloqueada || indice === 0} onClick={() => irPara(indice - 1)}>Anterior</button>
                            <button type="button" className={`btn ${marcada ? 'btn-warning' : 'btn-outline-secondary'}`} aria-pressed={marcada} disabled={bloqueada} onClick={marcar}><i className={`bi ${marcada ? 'bi-bookmark-fill' : 'bi-bookmark'} me-1`} aria-hidden="true"></i>Revisar depois</button>
                            {indice < total - 1
                                ? <button type="button" className="btn btn-primary" disabled={bloqueada} onClick={() => irPara(indice + 1)}>{respostas[atual.codigoQuestao] ? 'Próxima' : 'Pular'}</button>
                                : <button type="button" className="btn btn-primary" disabled={bloqueada} onClick={() => setConfirmar(true)}>Finalizar a prova</button>}
                        </div>
                    </div>
                    <aside className="col-lg-4 d-none d-lg-block">
                        <div className="card border-0 shadow-sm mapa-questoes-lateral">
                            <div className="card-body p-4">
                                <h2 className="h5 mb-3">Mapa de questões</h2>
                                {mapa}
                            </div>
                        </div>
                    </aside>
                </div>
            )}
        </div>
    );
}
