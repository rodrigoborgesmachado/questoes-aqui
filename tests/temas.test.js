import test from 'node:test';
import assert from 'node:assert/strict';
import { buildMaterialPayload, buildTemaPayload, buildTemaStatusPayload, listMaterias, temasPai, toMaterialForm, toTemaForm, validateMaterial, validateTema } from '../src/components/admin/Temas/temaFields.js';

const temas = [
    { codigo: 1, materia: 'Matemática', nome: 'Funções', isActive: '1' },
    { codigo: 2, materia: 'Matemática', nome: 'Função afim', codigoTemaPai: 1, isActive: '1' },
    { codigo: 3, materia: 'Biologia', nome: 'Citologia', isActive: '0' },
];

test('tema requires subject and name', () => {
    assert.equal(validateTema({ materia: ' ', nome: 'Funções' }), 'Matéria e nome do tema são obrigatórios.');
    assert.equal(validateTema({ materia: 'Matemática', nome: 'x'.repeat(256) }), 'O nome deve ter no máximo 255 caracteres.');
    assert.equal(validateTema({ materia: 'Matemática', nome: 'Funções' }), null);
});

test('tema form and payload keep the parent theme', () => {
    assert.deepEqual(toTemaForm(temas[1]), { materia: 'Matemática', nome: 'Função afim', codigoTemaPai: '1' });
    assert.deepEqual(buildTemaPayload({ materia: ' Matemática ', nome: ' Afim ', codigoTemaPai: '' }, temas[1]), { ...temas[1], materia: 'Matemática', nome: 'Afim', codigoTemaPai: null });
    assert.equal(buildTemaStatusPayload(temas[2]).isActive, '1');
});

test('subjects are unique and parents come from the same subject', () => {
    assert.deepEqual(listMaterias(temas), ['Biologia', 'Matemática']);
    assert.deepEqual(temasPai(temas, 'Matemática', '2').map((t) => t.codigo), [1]);
});

test('material validates required fields, https video and status', () => {
    const valido = { titulo: 'Funções', resumo: '', conteudo: '<p>Aula</p>', videoUrl: '', status: 'Publicado' };
    assert.equal(validateMaterial(valido), null);
    assert.equal(validateMaterial({ ...valido, titulo: '' }), 'O título é obrigatório.');
    assert.equal(validateMaterial({ ...valido, conteudo: ' ' }), 'O conteúdo é obrigatório.');
    assert.equal(validateMaterial({ ...valido, videoUrl: 'http://youtu.be/x' }), 'O vídeo deve ser um link https de até 500 caracteres.');
    assert.equal(validateMaterial({ ...valido, status: 'Outro' }), 'Status inválido.');
});

test('material payload links the theme and keeps the code on update', () => {
    assert.deepEqual(toMaterialForm({ titulo: 'T', resumo: null, conteudo: 'C', status: 'Rascunho' }), { titulo: 'T', resumo: '', conteudo: 'C', videoUrl: '', status: 'Rascunho' });
    assert.deepEqual(buildMaterialPayload({ titulo: ' T ', resumo: ' ', conteudo: 'C', videoUrl: '', status: 'Publicado' }, '5', { codigo: 9 }), { codigo: 9, codigoTema: 5, titulo: 'T', resumo: null, conteudo: 'C', videoUrl: null, status: 'Publicado' });
    assert.equal(buildMaterialPayload({ titulo: 'T', conteudo: 'C', status: 'Rascunho' }, 5).codigo, 0);
});
