import { htmlToText } from './seo.js';

// One budget for all generated HTML, including short URLs.
export const PRERENDER_LIMITS = { total: 14000, short: 250, hubs: 300, temas: 500 };

const provaYear = (prova) => Math.max(0, ...(String(prova?.nomeProva || '').match(/\b(?:19|20)\d{2}\b/g) || [String(prova?.dataAplicacao || '').slice(0, 4)]).map(Number).filter(Number.isFinite));
const byProva = (a, b) => provaYear(b) - provaYear(a) || Number(b.Id) - Number(a.Id);
const questionOrder = (a, b) => Number(a.numeroQuestao) - Number(b.numeroQuestao) || Number(a.Id) - Number(b.Id);

const roundRobin = (groups, limit) => {
    const selected = [];
    for (let round = 0; selected.length < limit; round++) {
        let found = false;
        for (const group of groups) {
            if (group[round]) {
                selected.push(group[round]);
                found = true;
                if (selected.length === limit) return selected;
            }
        }
        if (!found) break;
    }
    return selected;
};

export const selectPrerender = (provas, questoes, tipos, limits = PRERENDER_LIMITS) => {
    const provasById = new Map(provas.map((prova) => [prova.Id, prova]));
    const questoesPorProva = new Map();
    const temasById = new Map();
    for (const original of questoes) {
        const questao = { ...original, prova: original.prova || provasById.get(original.codigoProva) };
        const group = questoesPorProva.get(questao.codigoProva) || [];
        group.push(questao);
        questoesPorProva.set(questao.codigoProva, group);
        for (const association of questao.questoesTemas || []) {
            const tema = association.tema;
            if (!tema?.nome || !tema.materia || tema.isActive === '0') continue;
            const id = association.codigoTema;
            const item = temasById.get(id) || { codigoTema: id, tema: tema.nome, materia: tema.materia, questoes: [] };
            if (!item.questoes.some((q) => q.Id === questao.Id)) item.questoes.push(questao);
            temasById.set(id, item);
        }
    }
    for (const group of questoesPorProva.values()) group.sort(questionOrder);
    const orderedProvas = [...provas].sort(byProva);
    const selectedTipos = tipos.slice(0, Math.min(limits.hubs, limits.total));
    const selectedProvas = orderedProvas.slice(0, Math.max(0, Math.min(limits.hubs, limits.total) - selectedTipos.length));
    const temas = [...temasById.values()].sort((a, b) => b.questoes.length - a.questoes.length || a.codigoTema - b.codigoTema);
    const materias = [...new Set(temas.map((tema) => tema.materia))].sort();
    const selectedTemas = roundRobin(materias.map((materia) => temas.filter((tema) => tema.materia === materia)), Math.max(0, Math.min(limits.temas, limits.total - selectedTipos.length - selectedProvas.length)));
    const orderedGroups = [...questoesPorProva.entries()].sort(([idA, a], [idB, b]) => byProva(provasById.get(idA) || a[0].prova || { Id: idA }, provasById.get(idB) || b[0].prova || { Id: idB }));
    const selectedQuestoes = roundRobin(orderedGroups.map(([, group]) => group.filter((q) => htmlToText(q.campoQuestao) && q.respostasQuestoes?.length && q.respostasQuestoes.every((r) => htmlToText(r.textoResposta)))), Math.max(0, limits.total - selectedTipos.length - selectedProvas.length - selectedTemas.length));
    const remaining = Math.max(0, limits.total - selectedTipos.length - selectedProvas.length - selectedTemas.length - selectedQuestoes.length);
    // Only generate aliases for selected canonical pages, with what is left of the total budget.
    const shortCandidates = [
        ...selectedProvas.map((item) => ({ item, kind: 'provas' })),
        ...selectedQuestoes.map((item) => ({ item, kind: 'questoes' })),
    ].slice(0, Math.min(limits.short, remaining));
    return { tipos: selectedTipos, provas: selectedProvas, temas: selectedTemas, questoes: selectedQuestoes, shortCandidates, questoesPorProva, allTemas: temas };
};
