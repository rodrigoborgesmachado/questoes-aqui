import test from 'node:test';
import assert from 'node:assert/strict';
import { getQuestaoLinks, htmlToText, provaJsonLd, questaoDescription, questaoJsonLd, questaoTitle } from '../src/utils/seo.js';
import { provaPage, questaoPage, renderPage, tipoPage } from '../src/utils/prerender.js';

const prova = { Id: 267, nomeProva: 'OAB - 2022 - 35º Exame', banca: 'FGV', tipoProvaAssociado: [{ tipoProva: { descricao: 'OAB' } }, { tipoProva: { descricao: 'FGV' } }] };
const questao = (Id, numeroQuestao, materia) => ({
    Id,
    numeroQuestao,
    materia,
    codigoProva: 267,
    campoQuestao: `<b>Questão ${numeroQuestao}</b><br>Enunciado &amp; <i>texto</i>`,
    respostasQuestoes: [{ textoResposta: 'Primeira' }, { textoResposta: '<p>Segunda</p>' }],
    prova,
});
const questoes = [questao(1, 1, 'DIREITO CIVIL'), questao(2, 2, 'DIREITO PENAL'), questao(3, 3, 'DIREITO CIVIL')];
const template = '<html><head>\n    <meta name="description" content="Padrão" />\n    <title>Questões Aqui</title>\n  </head><body><div id="root"></div></body></html>';

test('htmlToText remove tags e entidades', () => {
    assert.equal(htmlToText('<b>Questão 1</b><br>A &amp; B&nbsp;<i>C</i>'), 'Questão 1 A & B C');
    assert.equal(htmlToText(null), '');
});

test('questaoTitle segue o formato com prova, matéria e gabarito', () => {
    assert.equal(questaoTitle(questoes[0]), 'Questão 1 – OAB - 2022 - 35º Exame – DIREITO CIVIL, com gabarito');
    assert.equal(questaoTitle({ numeroQuestao: 0 }), 'Questão, com gabarito');
    assert.ok(questaoDescription(questoes[0]).startsWith('Questão 1 de DIREITO CIVIL da prova OAB - 2022 - 35º Exame. Questão 1 Enunciado & texto'));
});

test('JSON-LD traz breadcrumb com tipo e quiz da questão', () => {
    assert.deepEqual(provaJsonLd(prova).itemListElement.map((item) => item.name), ['Início', 'Provas', 'OAB', 'OAB - 2022 - 35º Exame']);
    const [breadcrumb, quiz] = questaoJsonLd(questoes[0]);
    assert.equal(breadcrumb.itemListElement.at(-1).item, 'https://www.questoesaqui.com/questoes/1/oab-2022-35-exame-questao-1');
    assert.equal(breadcrumb.itemListElement.at(2).item, 'https://www.questoesaqui.com/provas/oab');
    assert.equal(quiz['@type'], 'Quiz');
    assert.equal(quiz.hasPart.text, 'Questão 1 Enunciado & texto');
    assert.deepEqual(quiz.hasPart.suggestedAnswer.map((answer) => answer.text), ['Primeira', 'Segunda']);
});

test('getQuestaoLinks retorna anterior, próxima e mesma matéria', () => {
    const links = getQuestaoLinks(questoes, questoes[1]);
    assert.equal(links.anterior.Id, 1);
    assert.equal(links.proxima.Id, 3);
    assert.deepEqual(links.mesmaMateria, []);
    assert.deepEqual(getQuestaoLinks(questoes, questoes[0]).mesmaMateria.map((item) => item.Id), [3]);
    assert.equal(getQuestaoLinks(questoes, questoes[2]).proxima, null);
});

test('renderPage gera head e conteúdo pré-renderizados', () => {
    const html = renderPage(template, questaoPage(questoes[1], questoes));
    assert.match(html, /<title data-default="Questões Aqui">Questão 2 – OAB - 2022 - 35º Exame – DIREITO PENAL, com gabarito \| Questões Aqui<\/title>/);
    assert.match(html, /<meta name="description" content="Questão 2 de DIREITO PENAL[^"]*" data-default="Padrão" \/>/);
    assert.match(html, /<link rel="canonical" href="https:\/\/www\.questoesaqui\.com\/questoes\/2\/oab-2022-35-exame-questao-2" data-prerender \/>/);
    assert.match(html, /<meta property="og:title" content="Questão 2 /);
    assert.match(html, /<script type="application\/ld\+json" data-prerender>\[\{"@context":"https:\/\/schema\.org","@type":"BreadcrumbList"/);
    assert.match(html, /<div id="root"><div class="visually-hidden"><h1>/);
    assert.match(html, /<p>Questão 2 Enunciado &amp; texto<\/p><ol type="A"><li>Primeira<\/li><li>Segunda<\/li><\/ol>/);
    assert.match(html, /<a href="\/questoes\/1\/oab-2022-35-exame-questao-1">Anterior: Questão 1<\/a>/);
    assert.match(html, /<a href="\/questoes\/3\/oab-2022-35-exame-questao-3">Próxima: Questão 3<\/a>/);
    assert.match(html, /<a href="\/provas\/267\/oab-2022-35-exame">OAB - 2022 - 35º Exame<\/a>/);
});

test('páginas de prova e tipo listam links', () => {
    const provaHtml = renderPage(template, provaPage(prova, questoes));
    assert.match(provaHtml, /<a href="\/questoes\/3\/oab-2022-35-exame-questao-3">Questão 3 – DIREITO CIVIL<\/a>/);
    const tipo = tipoPage({ descricao: 'OAB', resumo: 'Exame de Ordem.' }, [prova], ['DIREITO CIVIL']);
    assert.equal(tipo.path, '/provas/oab');
    assert.match(renderPage(template, tipo), /<a href="\/questoes\?tipos=OAB&amp;materias=DIREITO\+CIVIL">DIREITO CIVIL<\/a>/);
});
