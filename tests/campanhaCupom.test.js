import test from 'node:test';
import assert from 'node:assert/strict';
import { aplicarResultados, campanhaInicial, dividirEmLotes, filtrarDestinatarios, getStatusEnvio, mensagemErro, montarCampanha, podeReceber, resumirEnvio } from '../src/utils/campanhaCupom.js';

const items = [
    { codigo: 1, nome: 'Ana Souza', email: 'ana@teste.com', created: '2026-12-10T23:59:00', validado: true, status: null },
    { codigo: 2, nome: 'Bruno', email: 'bruno@teste.com', created: '2026-11-01T08:00:00', validado: false, status: 'enviado' },
    { codigo: 3, nome: 'Carla', email: 'carla@teste.com', created: null, validado: false, status: 'erro' },
];
const codigos = (lista) => lista.map((item) => item.codigo);

test('filtra por nome, email, período de cadastro, email validado e pendentes', () => {
    assert.deepEqual(codigos(filtrarDestinatarios(items)), [1, 2, 3]);
    assert.deepEqual(codigos(filtrarDestinatarios(items, { busca: ' SOUZA ' })), [1]);
    assert.deepEqual(codigos(filtrarDestinatarios(items, { busca: 'bruno@' })), [2]);
    assert.deepEqual(codigos(filtrarDestinatarios(items, { inicio: '2026-12-01', fim: '2026-12-10' })), [1]);
    assert.deepEqual(codigos(filtrarDestinatarios(items, { pendentes: true })), [1, 3]);
    assert.deepEqual(codigos(filtrarDestinatarios(items, { validado: 'sim' })), [1]);
    assert.deepEqual(codigos(filtrarDestinatarios(items, { validado: 'nao' })), [2, 3]);
});

test('só quem não recebeu, teve erro ou ficou no limite pode receber', () => {
    assert.equal(podeReceber({ status: 'limite' }), true);
    ['enviado', 'enviando', 'repetido', 'premium', 'indisponivel'].forEach((status) => assert.equal(podeReceber({ status }), false));
    assert.equal(getStatusEnvio(null).label, 'Não enviado');
});

test('divide em lotes sem perder ninguém', () => {
    const lista = Array.from({ length: 23 }, (_, indice) => indice);
    assert.deepEqual(dividirEmLotes(lista).map((lote) => lote.length), [10, 10, 3]);
    assert.deepEqual(dividirEmLotes(lista).flat(), lista);
    assert.deepEqual(dividirEmLotes([]), []);
});

test('aplica e resume os resultados', () => {
    const resultados = [{ codigo: 1, status: 'enviado' }, { codigo: 3, status: 'erro' }, { codigo: 9, status: 'premium' }];
    assert.deepEqual(aplicarResultados(items, resultados).map((item) => item.status), ['enviado', 'enviado', 'erro']);
    assert.deepEqual(resumirEnvio(resultados), { enviados: 1, erros: 1, pulados: 1 });
});

test('normaliza a campanha e respeita os limites da API', () => {
    assert.deepEqual(montarCampanha({ cupom: ' natal50 ', assunto: ' A ', mensagem: ' B ', validade: '' }), { cupom: 'NATAL50', assunto: 'A', mensagem: 'B', validade: null });
    assert.ok(campanhaInicial.assunto.length <= 150 && campanhaInicial.mensagem.length <= 2000);
});

test('mostra a validação da API', () => {
    assert.equal(mensagemErro({ response: { status: 400, data: { errors: { Cupom: ['Cupom inválido.'] } } } }, 'Falhou'), 'Cupom inválido.');
    assert.equal(mensagemErro(new Error(), 'Falhou'), 'Falhou');
});
