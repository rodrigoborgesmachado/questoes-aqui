import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { essayTexts } from '../../../data/enem/essayTexts';
import redacoesApi from '../../../services/apiServices/redacoesApi';
import simuladosEnemApi from '../../../services/apiServices/simuladosEnemApi';
import { selectIsPremium } from '../../../services/redux/assinaturaSlice';
import { draftRequest, exames, redacaoError } from '../../../utils/redacao';
import { formatarRelogio } from '../../../utils/simuladoEnem';
import { Workspace } from '../Redacao/RedacaoPage';
import '../Redacao/Redacao.css';
import useRelogio from './useRelogio';

export default function EtapaRedacao({ ano, id, dados, anoUrl }) {
    const { redacaoId } = dados.etapa;
    const navigate = useNavigate();
    const user = useSelector((state) => state.auth.code);
    const premium = useSelector(selectIsPremium);
    const restante = useRelogio(dados.prazo);
    const [attempt, setAttempt] = useState(null);
    const [error, setError] = useState('');
    const [retry, setRetry] = useState(0);
    const exame = exames.enem;
    const entry = exame.propostas.find((item) => item.id === String(ano));
    const edition = essayTexts[ano];

    useEffect(() => {
        let active = true;
        redacoesApi.obter(redacaoId)
            .catch((falha) => {
                if (falha?.response?.status !== 404) throw falha;
                // 409: outra aba criou o rascunho primeiro.
                return redacoesApi.salvar(redacaoId, draftRequest(entry, edition, '', 0, exame)).catch((conflito) => {
                    if (conflito?.response?.status !== 409) throw conflito;
                    return redacoesApi.obter(redacaoId);
                });
            })
            .then((redacao) => { if (active) { setAttempt(redacao); setError(''); } })
            .catch((falha) => active && setError(redacaoError(falha)));
        return () => { active = false; };
    }, [redacaoId, entry, edition, exame, retry]);

    const simulado = {
        tempoEsgotado: restante === 0,
        encerrar: () => simuladosEnemApi.finalizar(id, 'redacao'),
        concluir: (aviso) => navigate(anoUrl, { replace: true, state: aviso ? { aviso } : null }),
    };

    return (
        <div className="redacao-page">
            <div className="card border-0 shadow-sm mb-3">
                <div className="card-body d-flex flex-wrap justify-content-between align-items-center gap-3">
                    <div>
                        <span className="small text-body-secondary d-block">Simulado do Enem {ano} · Redação</span>
                        <h1 className="h5 mb-0">{entry.proposal.theme}</h1>
                    </div>
                    <span className={`badge rounded-pill border px-3 py-2 fs-6 ${restante <= 300 ? 'text-bg-warning' : 'bg-body text-body'}`} role="timer" aria-label="Tempo restante"><i className="bi bi-stopwatch me-1" aria-hidden="true"></i>{formatarRelogio(restante)}</span>
                </div>
            </div>
            {error && <div className="alert alert-danger" role="alert">{error} <button type="button" className="btn btn-link p-0" onClick={() => setRetry((valor) => valor + 1)}>Tentar novamente</button></div>}
            {!attempt && !error && <p role="status">Carregando a proposta…</p>}
            {attempt && <Workspace key={`${attempt.id}:${retry}`} entry={entry} edition={edition} attempt={attempt} premium={premium} user={user} exame={exame} simulado={simulado} onReload={() => { setAttempt(null); setRetry((valor) => valor + 1); }} />}
        </div>
    );
}
