import test from 'node:test';
import assert from 'node:assert/strict';
import { PRERENDER_LIMITS, selectPrerender } from '../src/utils/prerenderSelection.js';
import { prerenderFile, renderPage, temaPage } from '../src/utils/prerender.js';
import { buildSitemap } from '../src/utils/sitemap.js';

const prova = (Id, year) => ({ Id, nomeProva: `Prova ${year}` });
const question = (Id, p, numeroQuestao = Id) => ({ Id, codigoProva: p.Id, prova: p, numeroQuestao, campoQuestao: '<p>Enunciado</p>', respostasQuestoes: [{ textoResposta: 'Alternativa' }] });
const limits = { total: 10, short: 2, hubs: 3, temas: 2 };
const p1 = prova(1, 2026);
const p2 = prova(2, 2025);

test('orçamento prioriza as páginas do sitemap sobre as URLs curtas', () => {
    const questoes = Array.from({ length: PRERENDER_LIMITS.total }, (_, i) => question(i + 1, i % 2 ? p1 : p2));
    const selected = selectPrerender([p1, p2], questoes, [{ descricao: 'ENEM' }]);
    const full = selected.tipos.length + selected.provas.length + selected.temas.length + selected.questoes.length;
    assert.equal(full, PRERENDER_LIMITS.total);
    assert.equal(selected.shortCandidates.length, 0);
    const comSobra = selectPrerender([p1, p2], questoes.slice(0, 5), [], limits);
    assert.equal(comSobra.shortCandidates.length, limits.short);
    for (const { item, kind } of comSobra.shortCandidates) assert.ok((kind === 'provas' ? comSobra.provas : comSobra.questoes).includes(item));
});

test('questões alternam entre provas priorizando ano de aplicação e não data de edição', () => {
    const questoes = [question(11, p1, 1), question(12, p1, 2), question(21, p2, 1), question(22, p2, 2)];
    p2.updatedOn = '2030-01-01';
    const selected = selectPrerender([p2, p1], questoes, [], { ...limits, total: 7, short: 1, temas: 0 });
    assert.deepEqual(selected.provas.map((p) => p.Id), [1, 2]);
    assert.deepEqual(selected.questoes.map((q) => q.Id), [11, 21, 12, 22]);
    const shuffled = selectPrerender([p1, p2], [...questoes].reverse(), [], { ...limits, total: 7, short: 1, temas: 0 });
    assert.deepEqual(shuffled.questoes.map((q) => q.Id), selected.questoes.map((q) => q.Id));
});

test('questões sem enunciado ou alternativas textuais continuam fora da seleção', () => {
    const invalid = [
        { ...question(1, p1), campoQuestao: '<br>' },
        { ...question(2, p1), respostasQuestoes: [] },
        { ...question(3, p1), respostasQuestoes: [{ textoResposta: '' }] },
    ];
    const selected = selectPrerender([p1], [...invalid, question(4, p1)], [], limits);
    assert.deepEqual(selected.questoes.map((q) => q.Id), [4]);
});

test('temas usam relações públicas, distribuem matérias e não incluem temas inativos', () => {
    const association = (codigoTema, materia, nome, isActive = '1') => ({ codigoTema, tema: { materia, nome, isActive } });
    const questoes = [
        { ...question(1, p1), questoesTemas: [association(1, 'Física', 'Ondas'), association(2, 'Física', 'Óptica'), association(3, 'Química', 'Misturas'), association(4, 'História', 'Inativo', '0')] },
        { ...question(2, p1), questoesTemas: [association(1, 'Física', 'Ondas')] },
    ];
    const selected = selectPrerender([p1], questoes, [], limits);
    assert.deepEqual(selected.temas.map((t) => t.codigoTema), [1, 3]);
    assert.equal(selected.temas[0].questoes.length, 2);
    assert.equal(selected.allTemas.length, 3);
    assert.match(buildSitemap([], [], [], [], selected.allTemas), /\/materias\/3\/quimica-misturas/);
    const page = temaPage(selected.temas[0]);
    const html = renderPage('<head><title>Padrão</title></head><div id="root"></div>', page);
    assert.ok(html.includes('rel="canonical" href="https://www.questoesaqui.com/materias/1/fisica-ondas"'));
    assert.ok(html.includes('Enunciado'));
    assert.ok(html.includes('/questoes/1/prova-2026-questao-1'));
    assert.equal(html.includes('justificativaDificuldade'), false);
});

test('página é gravada como arquivo html, sem pasta própria', () => {
    assert.equal(prerenderFile('/questoes/1/prova-2026-questao-1'), '/questoes/1/prova-2026-questao-1.html');
});

test('catálogo vazio e orçamento pequeno não excedem limite nem geram caminhos fictícios', () => {
    const empty = selectPrerender([], [], [], limits);
    assert.deepEqual(empty.questoes, []);
    assert.deepEqual(empty.temas, []);
    const small = selectPrerender([p1, p2], [question(1, p1)], [{ descricao: 'ENEM' }], { total: 1, short: 0, hubs: 300, temas: 200 });
    assert.equal(small.tipos.length, 1);
    assert.equal(small.provas.length + small.questoes.length + small.temas.length + small.shortCandidates.length, 0);
});
