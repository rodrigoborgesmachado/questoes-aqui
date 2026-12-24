import test from 'node:test';
import assert from 'node:assert/strict';
import { montarCapitulo } from '../src/utils/capitulo.js';

const quadro = '<aside class="quadro quadro-tente"><p>Quanto cabe?</p><details><summary>Ver resposta</summary><p>60</p></details></aside>';

test('chapter sections get an anchor and enter the index in order', () => {
    const { html, secoes, isCapitulo } = montarCapitulo(`<h3>Volume em cm<sup>3</sup></h3>${quadro}<h4>Detalhe</h4><h3>Exercícios</h3>`);

    assert.equal(isCapitulo, true);
    assert.deepEqual(secoes, [{ id: 'secao-1', titulo: 'Volume em cm<sup>3</sup>' }, { id: 'secao-2', titulo: 'Exercícios' }]);
    assert.equal(html, `<h3 id="secao-1">Volume em cm<sup>3</sup></h3>${quadro}<h4>Detalhe</h4><h3 id="secao-2">Exercícios</h3>`);
});

test('content with only exercises is also a chapter', () => {
    assert.equal(montarCapitulo('<h3>Exercícios</h3><div class="exercicio"><p>1.</p></div>').secoes.length, 1);
});

test('themes without callouts and exercises stay unchanged', () => {
    const html = '<h3>Conceitos básicos</h3><p>Texto</p>';

    assert.deepEqual(montarCapitulo(html), { html, secoes: [], isCapitulo: false });
    assert.deepEqual(montarCapitulo(null), { html: '', secoes: [], isCapitulo: false });
});
