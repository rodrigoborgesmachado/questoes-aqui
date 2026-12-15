export const LINGUAS = { Ingles: 'Inglês', Espanhol: 'Espanhol' };

const CORES_ADAPTADAS = ['LARANJA', 'MARROM', 'VERDE', 'ROXO'];

export const temLinguagens = (enem) => Boolean(enem) && ((enem.dia === 1 && enem.ano >= 2017) || (enem.dia === 2 && enem.ano <= 2016));

export const linguasDisponiveis = (posicoes = []) => Object.keys(LINGUAS).filter((lingua) => posicoes.some((item) => item.lingua === lingua));

export const coresRegulares = (posicoes = []) => [...new Map(posicoes
    .filter((item) => !CORES_ADAPTADAS.includes(item.cor))
    .map((item) => [item.cor, item.numeroCaderno])).entries()]
    .map(([cor, numeroCaderno]) => ({ cor, numeroCaderno }))
    .sort((a, b) => (a.numeroCaderno ?? 99) - (b.numeroCaderno ?? 99) || a.cor.localeCompare(b.cor));

export const corPadrao = (cores = []) => (cores.some((item) => item.cor === 'AZUL') ? 'AZUL' : cores[0]?.cor ?? '');

export const montarOrdem = (posicoes = [], cor, lingua) => posicoes
    .filter((item) => item.cor === cor && (!item.lingua || item.lingua === lingua))
    .sort((a, b) => a.posicao - b.posicao)
    .map((item) => ({ codigoQuestao: item.codigoQuestao, posicao: item.posicao }));

export const numerarQuestao = (questao, numero) => ({
    ...questao,
    numeroQuestaoProva: questao.numeroQuestao,
    numeroQuestao: numero,
    campoQuestao: (questao.campoQuestao || '').replace(/^<b>Quest(ão|ao) \d+<\/b>/, `<b>Questão ${numero}</b>`),
});

export const formatarNota = (valor) => (valor == null ? '-' : valor.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }));

export const ETAPAS_ENEM = ['dia1', 'dia2', 'redacao'];
export const AREAS_ENEM = { LC: 'Linguagens', CH: 'Ciências Humanas', CN: 'Ciências da Natureza', MT: 'Matemática' };

export const descreverEtapa = (etapa, ano) => {
    if (etapa === 'redacao') return { titulo: 'Redação', conteudo: 'Texto dissertativo-argumentativo' };
    const antigo = ano <= 2016;
    if (etapa === 'dia1') return { titulo: '1º dia', conteudo: antigo ? 'Ciências Humanas e Ciências da Natureza' : 'Linguagens e Ciências Humanas' };
    return { titulo: '2º dia', conteudo: antigo ? 'Linguagens e Matemática' : 'Ciências da Natureza e Matemática' };
};

export const formatarLimite = (segundos) => {
    const horas = Math.floor(segundos / 3600);
    const minutos = Math.floor((segundos % 3600) / 60);
    return [horas > 0 && `${horas}h`, (minutos > 0 || horas === 0) && `${minutos}min`].filter(Boolean).join(' ');
};

export const formatarRelogio = (segundos) => {
    const total = Math.max(0, Math.floor(segundos));
    return [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60].map((valor) => String(valor).padStart(2, '0')).join(':');
};

export const restanteAte = (prazo, agora = Date.now()) => Math.max(0, Math.ceil((prazo - agora) / 1000));

export const montarEtapas = (ano, simulado) => ETAPAS_ENEM.map((etapa) => simulado?.etapas?.find((item) => item.etapa === etapa) ?? {
    etapa,
    situacao: 'pendente',
    limiteSegundos: { dia1: ano.limiteDia1, dia2: ano.limiteDia2, redacao: ano.limiteRedacao }[etapa],
});

export const montarNotas = (simulado) => [
    ...Object.entries(AREAS_ENEM).map(([area, nome]) => {
        const item = simulado?.areas?.find((valor) => valor.area === area);
        return { chave: area, nome, nota: item?.nota ?? null, margem: item?.margem ?? null, acertos: item?.acertos, questoes: item?.questoes, avisos: item?.aproximada ? item.avisos : [] };
    }),
    { chave: 'RED', nome: 'Redação', nota: simulado?.notaRedacao ?? null, margem: null, avisos: [] },
];

export const primeiraEmBranco = (ordem, respostas) => {
    const indice = ordem.findIndex((item) => !respostas[item.codigoQuestao]);
    return indice < 0 ? ordem.length : indice;
};

export const contarRespondidas = (ordem, respostas) => ordem.filter((item) => respostas[item.codigoQuestao]).length;

export const etapaEnemUrl = (ano, id, etapa) => `/enem/simular/${ano}/${id}/${etapa}`;

const areasDaEtapa = (etapa, ano) => {
    if (etapa === 'dia1') return ano <= 2016 ? ['CH', 'CN'] : ['LC', 'CH'];
    return ano <= 2016 ? ['LC', 'MT'] : ['CN', 'MT'];
};

// Cada dia tem dois blocos de 45 questões, e o 2º dia começa na 91.
export const mapearQuestoes = (ordem, respostas, revisar, etapa, ano) => {
    const questoes = ordem.map((item, indice) => ({ ...item, indice, respondida: Boolean(respostas[item.codigoQuestao]), revisar: revisar.includes(item.codigoQuestao) }));
    const segundaArea = etapa === 'dia1' ? 46 : 136;
    return areasDaEtapa(etapa, ano).map((area, bloco) => ({
        area,
        nome: AREAS_ENEM[area],
        questoes: questoes.filter((item) => (item.posicao >= segundaArea) === (bloco === 1)),
    }));
};

export const alternarRevisao = (revisar, codigo) => (revisar.includes(codigo) ? revisar.filter((item) => item !== codigo) : [...revisar, codigo]);

export const indiceInicial = (ordem, respostas, codigoAtual) => {
    const atual = ordem.findIndex((item) => item.codigoQuestao === codigoAtual);
    return atual >= 0 ? atual : Math.min(primeiraEmBranco(ordem, respostas), ordem.length - 1);
};

export const avisoFinalizar = (emBranco, revisar) => [
    emBranco > 0 && `${emBranco} ${emBranco === 1 ? 'questão está em branco e conta' : 'questões estão em branco e contam'} como erro na nota.`,
    revisar > 0 && `${revisar} ${revisar === 1 ? 'questão está marcada' : 'questões estão marcadas'} para revisar.`,
    'Depois de finalizar, não dá para voltar à prova.',
].filter(Boolean).join(' ');

// A lista vem da mais recente para a mais antiga; só vale a última tentativa de cada ano.
export const tentativaParaContinuar = (tentativas = []) => {
    const ultimas = tentativas.filter((item, indice) => tentativas.findIndex((outra) => outra.ano === item.ano) === indice);
    const emProva = ultimas.find((item) => item.etapas.some((etapa) => etapa.situacao === 'andamento'));
    const tentativa = emProva ?? ultimas.find((item) => !item.concluido && item.etapas.some((etapa) => etapa.situacao !== 'pendente'));
    if (!tentativa) return null;
    const etapa = tentativa.etapas.find((item) => item.situacao === 'andamento')?.etapa ?? null;
    return {
        ano: tentativa.ano,
        etapa,
        concluidas: tentativa.etapas.filter((item) => item.situacao === 'concluida').length,
        url: etapa ? etapaEnemUrl(tentativa.ano, tentativa.id, etapa) : `/enem/simular/${tentativa.ano}?tentativa=${encodeURIComponent(tentativa.id)}`,
    };
};

// Só as provas regulares com os dois dias entram no ano completo; as PPL seguem no simulado avulso.
export const anoDaProvaEnem = (anos = [], codigoProva) => anos.find((item) => [item.codigoProvaDia1, item.codigoProvaDia2].includes(Number(codigoProva)))?.ano ?? null;
