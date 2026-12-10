import test from 'node:test';
import assert from 'node:assert/strict';
import { canonicalLocation } from '../src/utils/slug.js';
import { renderPage, shortUrlPage } from '../src/utils/prerender.js';

test('URLs curtas preservam parâmetros e fragmento no encaminhamento', () => {
    for (const kind of ['provas', 'questoes']) {
        const short = `/${kind}/31`;
        assert.equal(canonicalLocation({ pathname: `${short}/`, search: '?inicio=2&utm_source=google', hash: '#questao' }, short, `${short}/nome`), `${short}/nome?inicio=2&utm_source=google#questao`);
        assert.equal(canonicalLocation({ pathname: `${short}/nome` }, short, `${short}/nome`), null);
        assert.equal(canonicalLocation({ pathname: `${short}/aulas` }, short, `${short}/nome`), null);
        assert.equal(canonicalLocation({ pathname: short }, short, short), null);
        assert.equal(canonicalLocation({ pathname: short }, short, null), null);
    }
});

test('HTML das URLs curtas aponta para a mesma canonical que o sitemap usa', () => {
    const prova = { Id: 31, nomeProva: 'PC RJ 2021' };
    const questao = { Id: 12674, prova, numeroQuestao: 4, campoQuestao: 'Enunciado' };
    const template = '<html><head><title>Padrão</title></head><body><div id="root"></div></body></html>';
    for (const [item, kind, expected] of [[prova, 'provas', '/provas/31/pc-rj-2021'], [questao, 'questoes', '/questoes/12674/pc-rj-2021-questao-4']]) {
        const page = shortUrlPage(item, kind);
        const html = renderPage(template, page);
        assert.equal(page.shortPath, `/${kind}/${item.Id}`);
        assert.equal(page.path, expected);
        assert.ok(html.includes(`<link rel="canonical" href="https://www.questoesaqui.com${expected}"`));
        assert.ok(html.includes(`<a href="${expected}">`));
        assert.equal((html.match(/rel="canonical"/g) || []).length, 1);
    }
    assert.equal(shortUrlPage({ Id: 31, nomeProva: '' }, 'provas'), null);
});
