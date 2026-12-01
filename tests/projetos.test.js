import test from 'node:test';
import assert from 'node:assert/strict';
import { buildProjetoPayload, buildStatusPayload, isProjetoAtivo, MAX_PROJETO_NOME, normalizeOrigin, toProjetoForm, validateProjeto } from '../src/components/admin/Projetos/projetoFields.js';
import { buildProjectTokenHeaders, isPublicQuestoesRequest } from '../src/services/apiServices/projectToken.js';

test('origin keeps only scheme, host and port', () => {
    assert.equal(normalizeOrigin('https://meusite.com.br/'), 'https://meusite.com.br');
    assert.equal(normalizeOrigin(' https://MeuSite.com.br/questoes?x=1 '), 'https://meusite.com.br');
    assert.equal(normalizeOrigin('http://localhost:5176'), 'http://localhost:5176');
    assert.equal(normalizeOrigin('ftp://meusite.com.br'), null);
    assert.equal(normalizeOrigin('meusite.com.br'), null);
    assert.equal(normalizeOrigin(), null);
});

test('project requires name and valid origin', () => {
    assert.equal(validateProjeto({ nome: 'Site', origin: 'https://site.com' }), null);
    assert.match(validateProjeto({ nome: ' ', origin: 'https://site.com' }), /nome/);
    assert.match(validateProjeto({ nome: 'x'.repeat(MAX_PROJETO_NOME + 1), origin: 'https://site.com' }), /nome/);
    assert.match(validateProjeto({ nome: 'Site', origin: 'site' }), /origin/);
});

test('payload keeps token and status from the original and normalizes fields', () => {
    const original = { codigo: 3, token: 'abc', isActive: '1' };
    assert.deepEqual(buildProjetoPayload({ nome: ' Site ', descricao: ' ', origin: 'https://site.com/app' }, original), {
        codigo: 3,
        token: 'abc',
        isActive: '1',
        nome: 'Site',
        descricao: null,
        origin: 'https://site.com',
    });
    assert.deepEqual(toProjetoForm({ nome: 'Site', descricao: null, origin: 'https://site.com', token: 'abc' }), { nome: 'Site', descricao: '', origin: 'https://site.com' });
});

test('status toggle switches active flag', () => {
    assert.equal(isProjetoAtivo({ isActive: '1' }), true);
    assert.equal(buildStatusPayload({ isActive: '1' }).isActive, '0');
    assert.equal(buildStatusPayload({ isActive: '0' }).isActive, '1');
});

test('project token header is sent only to public questions routes', () => {
    assert.equal(isPublicQuestoesRequest('/PublicQuestoes/provas-pagged'), true);
    assert.equal(isPublicQuestoesRequest('/Prova/pagged'), false);
    assert.deepEqual(buildProjectTokenHeaders('/PublicQuestoes/questao-by-id', 'abc'), { 'X-Project-Token': 'abc' });
    assert.deepEqual(buildProjectTokenHeaders('/Prova/pagged', 'abc'), {});
    assert.deepEqual(buildProjectTokenHeaders('/PublicQuestoes/questao-by-id', ''), {});
});
