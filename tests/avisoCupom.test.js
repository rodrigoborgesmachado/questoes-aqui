import test from 'node:test';
import assert from 'node:assert/strict';
import { avisoCupom, avisoFechado, deveExibirAviso, fecharAviso, linkAviso } from '../src/utils/avisoCupom.js';

const storage = new Map();
globalThis.localStorage = { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) };

const visitante = { app: false, isAuthenticated: false, isPremium: false, assinatura: null, pathname: '/', agora: Date.parse('2026-12-20T12:00:00-03:00') };

test('aparece para visitantes e para quem não é Premium', () => {
    assert.equal(deveExibirAviso(visitante), true);
    assert.equal(deveExibirAviso({ ...visitante, isAuthenticated: true, assinatura: { active: false } }), true);
});

test('não aparece para Premium, no app ou enquanto a assinatura não foi confirmada', () => {
    assert.equal(deveExibirAviso({ ...visitante, isAuthenticated: true, isPremium: true, assinatura: { active: true } }), false);
    assert.equal(deveExibirAviso({ ...visitante, app: true }), false);
    assert.equal(deveExibirAviso({ ...visitante, isAuthenticated: true }), false);
});

test('some depois da validade no horário de Brasília', () => {
    assert.equal(deveExibirAviso({ ...visitante, agora: Date.parse('2027-01-01T02:59:59Z') }), true);
    assert.equal(deveExibirAviso({ ...visitante, agora: Date.parse('2027-01-01T03:00:00Z') }), false);
});

test('não interrompe simulados, etapas do Enem e avaliações em andamento', () => {
    ['/simulados/prova/10', '/enem/simular/2025/7/dia-1', '/avaliacoes/3'].forEach((pathname) => assert.equal(deveExibirAviso({ ...visitante, pathname }), false));
    ['/simulados', '/enem/simular/2025', '/avaliacoes/3/resultado', '/planos'].forEach((pathname) => assert.equal(deveExibirAviso({ ...visitante, pathname }), true));
});

test('fechar vale só para a campanha atual', () => {
    assert.equal(avisoFechado(), false);
    fecharAviso();
    assert.equal(avisoFechado(), true);
    storage.forEach((_, key) => storage.set(key, 'OUTRO'));
    assert.equal(avisoFechado(), false);
});

test('o link leva o cupom para os planos', () => {
    assert.equal(linkAviso, `/planos?cupom=${avisoCupom.codigo}`);
});
