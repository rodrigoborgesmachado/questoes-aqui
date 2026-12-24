import test from 'node:test';
import assert from 'node:assert/strict';
import { renderPage, stableEntry } from '../src/utils/prerender.js';

const build = (versao) => `<!doctype html>
<html lang="pt-BR">
  <head>
    <link rel="icon" type="image/jpeg" href="/favicon.jpg" />
    <meta name="description" content="Padrão" />
    <title>Padrão</title>
    <script type="module" crossorigin src="/assets/index-${versao}.js"></script>
    <link rel="modulepreload" crossorigin href="/assets/chunk-${versao}.js">
    <link rel="stylesheet" crossorigin href="/assets/index-${versao}.css">
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>
`;
const page = { title: 'Questão 1', description: 'Descrição', path: '/questoes/1/prova-questao-1', body: '<h1>Questão 1</h1>' };

test('páginas ficam idênticas entre versões do site', () => {
    const html = renderPage(stableEntry(build('AAAA1111')).template, page);
    assert.equal(html, renderPage(stableEntry(build('BBBB2222')).template, page));
    assert.doesNotMatch(html, /\/assets\//);
    assert.match(html, /<link rel="stylesheet" href="\/entrada\.css" \/>/);
    assert.match(html, /<script type="module" src="\/entrada\.js"><\/script>/);
    assert.match(html, /rel="icon"/);
    assert.match(html, /<h1>Questão 1<\/h1>/);
});

test('arquivos de entrada carregam a versão atual, com o principal por último', () => {
    const { files } = stableEntry(build('AAAA1111'));
    assert.equal(files['entrada.js'], "import '/assets/chunk-AAAA1111.js';\nimport '/assets/index-AAAA1111.js';\n");
    assert.equal(files['entrada.css'], "@import url('/assets/index-AAAA1111.css');\n");
});

test('formato desconhecido mantém as referências originais', () => {
    for (const template of ['<html><head></head></html>', build('AAAA1111').replace('/assets/chunk', 'https://cdn.exemplo.com/chunk'), build('AAAA1111').replace(/<link rel="stylesheet".*>/, '')]) {
        assert.deepEqual(stableEntry(template), { template, files: {} });
    }
});
