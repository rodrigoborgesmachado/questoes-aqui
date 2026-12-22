import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { listarAndamento, obterAndamento, proximaPagina, removerAndamento, salvarAndamento, salvarTempoAndamento } from '../src/utils/simuladoAndamento.js';

const storage = new Map();
globalThis.localStorage = { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: (key) => storage.delete(key) };

const simulado = { nomeProva: 'Prova', total: 3, tempo: 60, escolha: null, respostas: [{ codigoQuestao: 1, certa: '1' }] };

beforeEach(() => storage.clear());

test('restaura o progresso salvo da prova', () => {
    salvarAndamento(7, '10', simulado, 1);
    assert.deepEqual(obterAndamento(7, '10'), { ...simulado, atualizado: 1 });
    assert.equal(obterAndamento(7, '11'), null);
});

test('não mostra o progresso para outro usuário', () => {
    salvarAndamento(7, '10', simulado);
    assert.deepEqual(listarAndamento(8), []);
});

test('lista o mais recente primeiro e remove só o escolhido', () => {
    salvarAndamento(7, '10', simulado, 1);
    salvarAndamento(7, '11', simulado, 2);
    assert.deepEqual(listarAndamento(7).map((item) => item.codigoProva), ['11', '10']);
    removerAndamento(7, '11');
    assert.deepEqual(listarAndamento(7).map((item) => item.codigoProva), ['10']);
    removerAndamento(7, '10');
    assert.equal(storage.size, 0);
});

test('o tempo não recria um simulado removido', () => {
    salvarAndamento(7, '10', simulado);
    salvarTempoAndamento(7, '10', 90);
    assert.equal(obterAndamento(7, '10').tempo, 90);
    removerAndamento(7, '10');
    salvarTempoAndamento(7, '10', 100);
    assert.equal(obterAndamento(7, '10'), null);
});

test('continua na primeira questão sem resposta, sem passar da última', () => {
    assert.equal(proximaPagina(null), 1);
    assert.equal(proximaPagina(simulado), 2);
    assert.equal(proximaPagina({ ...simulado, respostas: [1, 2, 3] }), 3);
});

test('ignora conteúdo inválido ou armazenamento indisponível', () => {
    storage.set('questoesaqui-simulados-andamento:7', '{');
    assert.deepEqual(listarAndamento(7), []);
    const original = globalThis.localStorage;
    globalThis.localStorage = { getItem: () => { throw new Error(); }, setItem: () => { throw new Error(); }, removeItem: () => { throw new Error(); } };
    assert.doesNotThrow(() => salvarAndamento(7, '10', simulado));
    globalThis.localStorage = original;
});
