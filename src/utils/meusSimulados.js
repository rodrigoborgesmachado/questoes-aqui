import { descreverEtapa, etapaEnemUrl, formatarLimite } from './simuladoEnem.js';

const SITUACOES_ETAPA = { pendente: 'Pendente', andamento: 'Em andamento', concluida: 'Concluída' };

// A API grava a data da tentativa em UTC, sem indicar o fuso.
export const formatarDataTentativa = (valor) => new Date(`${valor}${/Z$|[+-]\d\d:\d\d$/.test(valor) ? '' : 'Z'}`).toLocaleDateString('pt-BR');

export const formatarTempoProva = (segundos) => formatarLimite(Math.max(60, Math.round((segundos || 0) / 60) * 60));

export const tentativasIniciadas = (tentativas = []) => tentativas.filter((item) => item.etapas.some((etapa) => etapa.situacao !== 'pendente'));

const situacaoRedacao = (etapa) => (etapa.situacao === 'concluida' && ['rascunho', 'corrigindo'].includes(etapa.statusRedacao) ? 'Aguardando correção' : SITUACOES_ETAPA[etapa.situacao]);

// Só a tentativa mais recente do ano pode ser continuada.
export const descreverTentativa = (tentativa, tentativas = [tentativa]) => {
    const andamento = tentativa.etapas.find((etapa) => etapa.situacao === 'andamento');
    const atual = tentativas.find((item) => item.ano === tentativa.ano)?.id === tentativa.id;
    const aguardandoCorrecao = tentativa.concluido && tentativa.notaRedacao == null;
    const paginaAno = `/enem/simular/${tentativa.ano}?tentativa=${encodeURIComponent(tentativa.id)}`;
    return {
        etapas: tentativa.etapas.map((etapa) => ({
            etapa: etapa.etapa,
            titulo: descreverEtapa(etapa.etapa, tentativa.ano).titulo,
            concluida: etapa.situacao === 'concluida',
            situacao: etapa.etapa === 'redacao' ? situacaoRedacao(etapa) : SITUACOES_ETAPA[etapa.situacao],
        })),
        concluidas: tentativa.etapas.filter((etapa) => etapa.situacao === 'concluida').length,
        aguardandoCorrecao,
        restante: andamento?.restanteSegundos == null ? null : formatarLimite(Math.max(60, andamento.restanteSegundos)),
        acao: andamento ? 'Continuar' : aguardandoCorrecao ? 'Corrigir a redação' : tentativa.concluido || !atual ? 'Ver resultado' : 'Continuar',
        url: andamento ? etapaEnemUrl(tentativa.ano, tentativa.id, andamento.etapa) : paginaAno,
    };
};

export const resumirSimulados = (meus, tentativas) => {
    const iniciadas = tentativasIniciadas(tentativas);
    const melhor = iniciadas.filter((item) => item.media != null).sort((a, b) => b.media - a.media)[0];
    return {
        quantidade: meus.total + iniciadas.length,
        tempo: meus.tempoTotal > 0 ? formatarTempoProva(meus.tempoTotal) : '-',
        melhorMedia: melhor ? { media: melhor.media, ano: melhor.ano } : null,
    };
};

export const descreverEvolucao = ({ percentual, percentualAnterior }) => {
    if (percentualAnterior == null) return null;
    const diferenca = percentual - percentualAnterior;
    if (diferenca === 0) return { texto: 'Mesmo resultado da última vez', icone: 'bi-dash', cor: 'secondary' };
    return diferenca > 0
        ? { texto: `+${diferenca}% em relação à última vez`, icone: 'bi-arrow-up', cor: 'success' }
        : { texto: `${diferenca}% em relação à última vez`, icone: 'bi-arrow-down', cor: 'danger' };
};
