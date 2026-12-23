import test from 'node:test';
import assert from 'node:assert/strict';
import { descreverPlanos, descreverRenovacao, montarOpcoesPlano } from '../src/utils/assinantes.js';

test('renewal is described from the contract status', () => {
    assert.deepEqual(['Active', 'Pending', 'Canceled', null].map(descreverRenovacao), ['Sim', 'Pendente', 'Não', 'Não']);
});

test('active subscribers by plan are summarized in one line', () => {
    assert.equal(descreverPlanos([{ nome: 'Mensal', quantidade: 3 }, { nome: 'Anual', quantidade: 1 }]), 'Mensal: 3 · Anual: 1');
    assert.equal(descreverPlanos(), '');
});

test('plan options include plans no longer on sale without repeating the current ones', () => {
    const opcoes = montarOpcoesPlano([{ Key: 'mensal', Name: 'Mensal' }], [{ chave: 'mensal', nome: 'Mensal' }, { chave: 'antigo', nome: 'Antigo' }]);
    assert.deepEqual(opcoes, [{ chave: 'mensal', nome: 'Mensal' }, { chave: 'antigo', nome: 'Antigo' }]);
});
