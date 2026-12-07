import test from 'node:test';
import assert from 'node:assert/strict';
import { filtrarMaterias, quantidadeQuestoes, temaPath } from '../src/utils/materias.js';

const materias = [
    { materia: 'Matemática', temas: [{ codigoTema: 1, tema: 'Funções' }, { codigoTema: 2, tema: 'Porcentagem' }] },
    { materia: 'Português', temas: [{ codigoTema: 3, tema: 'Crase' }, { codigoTema: 4, tema: 'Função da linguagem' }] },
];

test('tema path carries the code and a readable slug', () => {
    assert.equal(temaPath({ codigoTema: 7, materia: 'Matemática', tema: 'Funções do 1º grau' }), '/materias/7/matematica-funcoes-do-1-grau');
    assert.equal(temaPath({ codigoTema: 7 }), '/materias/7');
});

test('search keeps the whole subject or only the matching themes', () => {
    assert.equal(filtrarMaterias(materias, ' '), materias);
    assert.deepEqual(filtrarMaterias(materias, 'matematica').map((m) => m.temas.length), [2]);
    assert.deepEqual(filtrarMaterias(materias, 'funcao').flatMap((m) => m.temas.map((t) => t.codigoTema)), [4]);
    assert.deepEqual(filtrarMaterias(materias, 'fun').flatMap((m) => m.temas.map((t) => t.codigoTema)), [1, 4]);
    assert.deepEqual(filtrarMaterias(materias, 'geografia'), []);
});

test('question count is pluralized', () => {
    assert.equal(quantidadeQuestoes(1), '1 questão');
    assert.equal(quantidadeQuestoes(0), '0 questões');
});
