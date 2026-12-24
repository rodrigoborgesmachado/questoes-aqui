import test from 'node:test';
import assert from 'node:assert/strict';
import { comNovasTentativas, INTERVALOS_TENTATIVAS, isFalhaTemporaria } from '../src/utils/novasTentativas.js';

const falha = (status, data) => Object.assign(new Error('falha'), { isAxiosError: true, response: status && { status, data } });
const intervalos = [0, 0];

const criarBusca = (...resultados) => {
    const buscar = async () => {
        const resultado = resultados[Math.min(buscar.chamadas++, resultados.length - 1)];
        if (resultado instanceof Error) throw resultado;
        return resultado;
    };
    buscar.chamadas = 0;
    return buscar;
};

test('rede, tempo esgotado, 5xx e exceção interna da API são falhas temporárias', () => {
    [falha(), falha(408), falha(429), falha(500), falha(503), falha(400, { success: false })].forEach((error) => assert.equal(isFalhaTemporaria(error), true));
    [falha(400, { errors: {} }), falha(401), falha(403), falha(404), new TypeError('bug')].forEach((error) => assert.equal(isFalhaTemporaria(error), false));
});

test('busca de novo após falha temporária e devolve o resultado', async () => {
    const buscar = criarBusca(falha(503), falha(), { object: { Id: 1 } });
    assert.deepEqual(await comNovasTentativas(buscar, { intervalos }), { object: { Id: 1 } });
    assert.equal(buscar.chamadas, 3);
});

test('para no limite de tentativas e repassa o erro', async () => {
    const erro = falha(500);
    const buscar = criarBusca(erro);
    await assert.rejects(comNovasTentativas(buscar, { intervalos }), erro);
    assert.equal(buscar.chamadas, INTERVALOS_TENTATIVAS.length + 1);
});

test('questão inexistente e falha definitiva não geram nova tentativa', async () => {
    const inexistente = criarBusca({ success: false, message: 'Not found' });
    await comNovasTentativas(inexistente, { intervalos });
    assert.equal(inexistente.chamadas, 1);
    const definitiva = criarBusca(falha(404));
    await assert.rejects(comNovasTentativas(definitiva, { intervalos }));
    assert.equal(definitiva.chamadas, 1);
});

test('interrompe as tentativas quando a questão é trocada durante a espera', async () => {
    let ativa = true;
    const buscar = criarBusca(falha(503));
    const busca = comNovasTentativas(buscar, { intervalos: [5, 5], continuar: () => ativa });
    setTimeout(() => { ativa = false; }, 0);
    await assert.rejects(busca);
    assert.equal(buscar.chamadas, 1);
});
