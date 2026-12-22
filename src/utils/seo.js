import tiposProva from '../pages/client/Provas/ProvasPage/tiposProva.js';
import conteudoExames from '../data/exames/index.js';
import { provaPath, questaoPath, tipoPath } from './slug.js';
import { SITE_URL } from './sitemap.js';

export const SITE_NAME = 'Questões Aqui';

const entities = { nbsp: ' ', lt: '<', gt: '>', quot: '"', '#39': "'", amp: '&' };

export const htmlToText = (html) => String(html ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(nbsp|lt|gt|quot|#39|amp);/g, (_, entity) => entities[entity])
    .replace(/\s+/g, ' ')
    .trim();

const truncate = (text, maxLength) => (text.length > maxLength ? `${text.slice(0, maxLength - 3).trim()}...` : text);

export const getTipoProva = (prova) => (prova?.tipoProvaAssociado || [])
    .map((associado) => tiposProva.find((tipo) => tipo.descricao === associado.tipoProva?.descricao))
    .find(Boolean);

export const questaoLabel = (questao) => (questao?.numeroQuestao > 0 ? `Questão ${questao.numeroQuestao}` : 'Questão');

export const questaoTitle = (questao) => `${[questaoLabel(questao), questao?.prova?.nomeProva, questao?.materia].filter(Boolean).join(' – ')}, com gabarito`;

export const questaoDescription = (questao) => truncate(
    [`${questaoLabel(questao)}${questao?.materia ? ` de ${questao.materia}` : ''}${questao?.prova?.nomeProva ? ` da prova ${questao.prova.nomeProva}` : ''}.`, htmlToText(questao?.campoQuestao)].filter(Boolean).join(' '),
    160
);

export const provaDescription = (prova) => `Questões da prova ${[prova?.nomeProva, prova?.banca, prova?.dataAplicacao].filter(Boolean).join(' · ') || 'selecionada'}. Resolva em sequência ou faça o simulado no Questões Aqui.`;

export const tipoTitle = (tipo) => conteudoExames[tipo.descricao]?.titulo || `Provas ${tipo.descricao}`;

export const tipoDescription = (tipo) => conteudoExames[tipo.descricao]?.descricao || `${tipo.resumo} Provas anteriores de ${tipo.descricao} com questões por disciplina para resolver online ou fazer simulado.`;

const breadcrumbJsonLd = (items) => ({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: `${SITE_URL}${item.path}` })),
});

const provaBreadcrumbItems = (prova) => {
    const tipo = getTipoProva(prova);
    return [
        { name: 'Início', path: '/' },
        { name: 'Provas', path: '/provas' },
        ...(tipo ? [{ name: tipo.descricao, path: tipoPath(tipo.descricao) }] : []),
        { name: prova?.nomeProva || 'Prova', path: provaPath(prova) },
    ];
};

export const provaJsonLd = (prova) => breadcrumbJsonLd(provaBreadcrumbItems(prova));

export const questaoJsonLd = (questao) => [
    breadcrumbJsonLd([...provaBreadcrumbItems(questao.prova || { Id: questao.codigoProva }), { name: questaoLabel(questao), path: questaoPath(questao) }]),
    {
        '@context': 'https://schema.org',
        '@type': 'Quiz',
        name: questaoTitle(questao),
        about: questao.materia ? { '@type': 'Thing', name: questao.materia } : undefined,
        hasPart: {
            '@type': 'Question',
            eduQuestionType: 'Multiple choice',
            text: htmlToText(questao.campoQuestao) || questaoLabel(questao),
            suggestedAnswer: (questao.respostasQuestoes || []).map((resposta, index) => ({ '@type': 'Answer', position: index, text: htmlToText(resposta.textoResposta) })),
        },
    },
];

export const getQuestaoLinks = (questoes, questao) => {
    const index = questoes.findIndex((item) => item.Id === questao.Id);
    return {
        anterior: index > 0 ? questoes[index - 1] : null,
        proxima: index >= 0 && index < questoes.length - 1 ? questoes[index + 1] : null,
        mesmaMateria: questao.materia ? questoes.filter((item) => item.materia === questao.materia && item.Id !== questao.Id).slice(0, 5) : [],
    };
};
