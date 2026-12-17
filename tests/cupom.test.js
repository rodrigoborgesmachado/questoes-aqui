import test from 'node:test';
import assert from 'node:assert/strict';
import { capturarCupom, descartarCupomEnviado, lerCupom, marcarCupomEnviado, salvarCupom } from '../src/utils/cupom.js';

const storage = new Map();
globalThis.localStorage = { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value), removeItem: (key) => storage.delete(key) };

test.beforeEach(() => storage.clear());

test('the coupon of the link is stored and links without coupon keep it', () => {
    capturarCupom('?utm_source=insta&cupom=%20volta10%20');
    assert.equal(lerCupom(), 'VOLTA10');
    capturarCupom('?utm_source=insta');
    capturarCupom('?cupom=');
    assert.equal(lerCupom(), 'VOLTA10');
    capturarCupom('?cupom=OUTRO');
    assert.equal(lerCupom(), 'OUTRO');
});

test('clearing the field removes the stored coupon', () => {
    salvarCupom('volta10');
    assert.equal(lerCupom(), 'VOLTA10');
    salvarCupom('  ');
    assert.equal(lerCupom(), '');
    assert.equal(storage.size, 0);
});

test('only a coupon already sent is discarded', () => {
    salvarCupom('VOLTA10');
    descartarCupomEnviado();
    assert.equal(lerCupom(), 'VOLTA10');
    marcarCupomEnviado('VOLTA10');
    assert.equal(lerCupom(), 'VOLTA10');
    descartarCupomEnviado();
    assert.equal(lerCupom(), '');
});

test('subscribing without coupon stores nothing', () => {
    marcarCupomEnviado('');
    assert.equal(storage.size, 0);
});

test('invalid or blocked storage does not break the page', () => {
    storage.set('questoesaqui-cupom', '{quebrado');
    assert.equal(lerCupom(), '');
    const original = globalThis.localStorage;
    const falhar = () => { throw new Error('bloqueado'); };
    globalThis.localStorage = { getItem: falhar, setItem: falhar, removeItem: falhar };
    assert.doesNotThrow(() => capturarCupom('?cupom=VOLTA10'));
    assert.equal(lerCupom(), '');
    globalThis.localStorage = original;
});
