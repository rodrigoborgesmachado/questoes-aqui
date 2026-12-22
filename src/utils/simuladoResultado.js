export const parseRespostas = (value) => {
    try {
        return JSON.parse(value || '[]');
    } catch {
        return [];
    }
};

export const getPercentual = (respostas = []) => {
    const certas = respostas.filter((item) => item.certa === '1').length;
    return respostas.length > 0 ? Math.round((certas / respostas.length) * 100) : 0;
};

export const getMensagem = (percentual) => {
    if (percentual >= 80) return 'Mandou muito bem!';
    if (percentual >= 60) return 'Bom resultado, continue assim!';
    if (percentual >= 40) return 'Bom caminho, dá para melhorar!';
    return 'Continue praticando, você chega lá!';
};

export const formatDuration = (seconds) => {
    const total = Math.max(Math.round(seconds), 0);
    if (total < 60) return `${total}s`;
    const minutes = Math.floor(total / 60);
    const rest = total % 60;
    return rest > 0 ? `${minutes}min ${rest}s` : `${minutes}min`;
};

export const getSimuladoAnterior = (simulados = [], atual) => simulados
    .filter((item) => item.codigoProva === atual.codigoProva && item.codigo !== atual.codigo && new Date(item.created) < new Date(atual.created))
    .sort((a, b) => new Date(b.created) - new Date(a.created))[0] || null;

export const getShareText = (percentual, nomeProva) => `Fiz ${percentual}% de aproveitamento no simulado${nomeProva ? ` ${nomeProva}` : ''} no Questões Aqui! 🎯`;

export const getResumoResultado = (itens = [], puladasSemNumero = 0, tempo = 0) => {
    const respondidas = itens.filter((item) => item.certa != null);
    const acertos = respondidas.filter((item) => item.certa === '1').length;
    return {
        respondidas: respondidas.length,
        acertos,
        erros: respondidas.length - acertos,
        puladas: itens.length - respondidas.length + puladasSemNumero,
        percentual: getPercentual(respondidas),
        tempoMedio: respondidas.length > 0 ? tempo / respondidas.length : 0,
    };
};

export const registrarVisita = (sessao, questao, ordem) => (sessao[questao.Id] ? sessao : {
    ...sessao,
    [questao.Id]: { codigoQuestao: questao.Id, numeroQuestao: questao.numeroQuestao, certa: null, ordem },
});

export const registrarResposta = (sessao, codigoQuestao, certa) => ({
    ...sessao,
    [codigoQuestao]: { ...sessao[codigoQuestao], certa: certa ? '1' : '0' },
});

export const getItensSessao = (sessao) => Object.values(sessao).sort((a, b) => a.ordem - b.ordem);

export const getLetraAlternativa = (alternativas = [], codigo) => {
    const indice = alternativas.findIndex((item) => item.codigo === codigo);
    return indice >= 0 ? String.fromCharCode(65 + indice) : null;
};

export const montarResposta = ({ questao, codigoMarcada, codigoCorreta, certa, tempo }) => ({
    codigoProva: questao.codigoProva,
    codigoQuestao: questao.Id,
    certa,
    numeroQuestao: `${questao.numeroQuestaoProva ?? questao.numeroQuestao}`,
    materia: questao.materia || null,
    assunto: questao.assunto || null,
    alternativaMarcada: getLetraAlternativa(questao.respostasQuestoes, codigoMarcada),
    alternativaCorreta: getLetraAlternativa(questao.respostasQuestoes, codigoCorreta),
    tempo,
});

export const getAcertosPorMateria = (respostas = []) => {
    const materias = new Map();
    respostas.filter((item) => item.materia).forEach(({ materia, certa }) => {
        const atual = materias.get(materia) || { label: materia, primary: 0, secondary: 0 };
        atual[certa === '1' ? 'primary' : 'secondary'] += 1;
        materias.set(materia, atual);
    });
    return [...materias.values()];
};

export const getPontosFracos = (respostas = [], quantidade = 3) => {
    const assuntos = new Map();
    respostas.filter((item) => item.materia).forEach(({ materia, assunto, certa }) => {
        const chave = JSON.stringify([materia, assunto]);
        const atual = assuntos.get(chave) || { materia, assunto, erros: 0, total: 0 };
        atual.total += 1;
        atual.erros += certa === '1' ? 0 : 1;
        assuntos.set(chave, atual);
    });
    return [...assuntos.values()]
        .filter((item) => item.erros > 0)
        .sort((a, b) => b.erros - a.erros || b.erros / b.total - a.erros / a.total)
        .slice(0, quantidade);
};

export const getPraticarUrl = ({ materia, assunto }) => `/praticar?${new URLSearchParams({ materias: materia, ...(assunto && { assuntos: assunto }), randon: 'true' })}`;

export const getErrosRevisao = (respostas = []) => respostas.filter((item) => item.certa !== '1' && item.alternativaMarcada);
