import test from 'node:test';
import assert from 'node:assert/strict';
import { getBottomNavItems, getMaisGroups, isFocusPath } from '../src/components/client/ClientBottomNav/bottomNavItems.js';
import { outrosExames } from '../src/utils/outrosExames.js';

const activeLabels = (path, isAuthenticated = true) => getBottomNavItems(isAuthenticated).filter((item) => item.isActive(path)).map((item) => item.label);

test('the bottom bar shows simulados for logged users and sisu for visitors', () => {
    assert.deepEqual(getBottomNavItems(true).map((item) => item.path), ['/', '/provas', '/questoes', '/simulados', '/mais']);
    assert.deepEqual(getBottomNavItems(false).map((item) => item.path), ['/', '/provas', '/questoes', '/sisu/notas-de-corte', '/mais']);
});

test('the other exams have an icon from the exam type list', () => {
    assert.deepEqual(outrosExames.map((item) => item.label), ['ITA', 'Fuvest', 'OAB', 'CFC', 'CPA']);
    assert.ok(outrosExames.every((item) => item.icon));
});

test('exactly one tab is active for each section', () => {
    for (const [path, label] of [['/', 'Início'], ['/provas', 'Provas'], ['/provas/12', 'Provas'], ['/questoes', 'Questões'], ['/questoes/5', 'Questões'], ['/praticar', 'Questões'], ['/simulados', 'Simulados'], ['/simulados/resultado/3', 'Simulados'], ['/mais', 'Mais'], ['/sobre', 'Mais'], ['/ranking', 'Mais'], ['/planos', 'Mais'], ['/enem/como-a-nota-e-calculada', 'Mais'], ['/enem/simular/2023', 'Simulados']]) {
        assert.deepEqual(activeLabels(path), [label], path);
    }
    assert.deepEqual(activeLabels('/sisu/calculadora-enem', false), ['Sisu']);
    assert.deepEqual(activeLabels('/provasx'), []);
    assert.deepEqual(activeLabels('/perfil'), []);
});

test('the bar is hidden while answering a simulado or an avaliação', () => {
    assert.equal(isFocusPath('/simulados/prova/10'), true);
    assert.equal(isFocusPath('/avaliacoes/abc'), true);
    assert.equal(isFocusPath('/avaliacoes/abc/resultado'), false);
    assert.equal(isFocusPath('/simulados'), false);
    assert.equal(isFocusPath('/enem/simular/2023/abc/dia1'), true);
    assert.equal(isFocusPath('/enem/simular/2023'), false);
});

test('the mais page keeps the links that left the top menu and the footer', () => {
    const paths = (isAuthenticated) => getMaisGroups(isAuthenticated).flatMap((group) => group.links.map((link) => link.path ?? link.href));
    const logged = paths(true);
    for (const path of ['/enem/simular', '/enem/como-a-nota-e-calculada', '/provas?tipos=ENEM', '/provas?tipos=IFTM', '/provas?tipos=UFU', '/provas/ita', '/provas/fuvest', '/provas/oab', '/provas/cfc', '/provas/cpa', '/sisu/notas-de-corte', '/sisu/comparar', '/sisu/calculadora-enem', '/planos', '/sobre', '/privacidade', '/termos', '/contato']) {
        assert.ok(logged.includes(path), path);
    }
    assert.ok(logged.some((path) => path.startsWith('https://www.tabuadadivertida.com/')));
    assert.ok(!logged.includes('/ranking'));
    assert.ok(!getMaisGroups(true).some((group) => group.title === 'Sua conta'));
    const visitor = paths(false);
    assert.ok(visitor.includes('/criar-conta') && visitor.includes('/entrar') && visitor.includes('/planos'));
    assert.ok(!visitor.includes('/ranking') && !visitor.includes('/sisu/notas-de-corte'));
});
