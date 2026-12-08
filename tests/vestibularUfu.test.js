import test from 'node:test';
import assert from 'node:assert/strict';
import processosUfu from '../src/data/ufu/processosUfu.js';
import { anosNotasCorteUfu, notasCorteUfu } from '../src/data/ufu/notasCorteUfu.js';
import redacaoUfu from '../src/data/ufu/redacaoUfu.js';
import { abaUfu, cursosUfu, descricaoOfertaUfu, formatarAcertos, formatarDataProcesso, formatarEscore, modalidadesDaOferta, modalidadesUfu, ofertasUfu, ordenarProcessos, statusProcessoLabels, urlRedacaoAprovaUfu } from '../src/utils/vestibularUfu.js';

test('aba inválida ou ausente volta para provas', () => {
    assert.equal(abaUfu('notas-de-corte'), 'notas-de-corte');
    assert.equal(abaUfu('vestibulares'), 'vestibulares');
    assert.equal(abaUfu('redacao'), 'redacao');
    assert.equal(abaUfu('outra'), 'provas');
    assert.equal(abaUfu(null), 'provas');
});

test('processos ficam do mais recente para o mais antigo e datas no padrão brasileiro', () => {
    const ordenados = ordenarProcessos([{ period: '2015-2' }, { period: '2027-2' }, { period: '2020-1' }]);
    assert.deepEqual(ordenados.map((processo) => processo.period), ['2027-2', '2020-1', '2015-2']);
    assert.equal(formatarDataProcesso({ date: '2026-05-17' }), '17/05/2026');
    assert.equal(formatarDataProcesso({ date: '2026-03-16', end: '2026-04-14' }), '16/03/2026 a 14/04/2026');
});

test('dados dos processos têm status conhecido, datas e links', () => {
    assert.equal(processosUfu.length, 13);
    for (const processo of processosUfu) {
        assert.ok(statusProcessoLabels[processo.status], processo.id);
        assert.ok(processo.links.length > 0, processo.id);
        assert.ok(processo.officialUrl.startsWith('https://'), processo.id);
    }
});

test('notas de corte filtram cursos e ofertas por vestibular', () => {
    const notas = [
        { period: '2026-2', campus: 'Santa Mônica', course: 'Direito', shift: 'Noturno', degree: 'Bacharelado', phase1: { AC: 40 }, final: {} },
        { period: '2026-2', campus: 'Pontal', course: 'Administração', shift: 'Integral', degree: 'Bacharelado', phase1: { AC: 30 }, final: { AC: 545.1 } },
        { period: '2026-2', campus: 'Glória', course: 'Administração', shift: 'Integral', degree: 'Bacharelado', phase1: {}, final: { LB_EP: 401.49 } },
        { period: '2025-2', campus: 'Pontal', course: 'Medicina', shift: 'Integral', degree: 'Bacharelado', phase1: { AC: 60 }, final: {} },
    ];
    assert.deepEqual(cursosUfu(notas, '2026-2'), ['Administração', 'Direito']);
    assert.deepEqual(ofertasUfu(notas, '2026-2', 'Administração').map(descricaoOfertaUfu), ['Campus Glória · Integral · Bacharelado', 'Campus Pontal · Integral · Bacharelado']);
    assert.deepEqual(ofertasUfu(notas, '2025-2', 'Administração'), []);
    assert.deepEqual(modalidadesDaOferta(notas[1]), ['AC']);
    assert.deepEqual(modalidadesDaOferta({ phase1: { LB_EP: 10 }, final: { AC: 500 } }), ['AC', 'LB_EP']);
});

test('notas formatadas com traço quando não há valor', () => {
    assert.equal(formatarAcertos(1), '1 acerto');
    assert.equal(formatarAcertos(30), '30 acertos');
    assert.equal(formatarAcertos(undefined), '—');
    assert.equal(formatarEscore(421.63), '421,63');
    assert.equal(formatarEscore(undefined), '—');
});

test('dados das notas de corte usam vestibulares e modalidades conhecidos', () => {
    const periodos = new Set(anosNotasCorteUfu.map((ano) => ano.period));
    assert.equal(notasCorteUfu.length, 435);
    for (const nota of notasCorteUfu) {
        assert.ok(periodos.has(nota.period), nota.period);
        for (const sigla of [...Object.keys(nota.phase1), ...Object.keys(nota.final)]) {
            assert.ok(modalidadesUfu[sigla], sigla);
        }
    }
});

test('redação soma 80 pontos e cada situação aponta para a página do Aprova UFU', () => {
    assert.equal(redacaoUfu.criteria.reduce((soma, criterio) => soma + criterio.points, 0), 80);
    assert.deepEqual(ordenarProcessos(redacaoUfu.editions).map((edicao) => edicao.period).slice(0, 2), ['2026-2', '2025-2']);
    for (const edicao of redacaoUfu.editions) {
        assert.ok(edicao.url.startsWith('https://'), edicao.id);
        assert.ok(edicao.proposals.length > 0, edicao.id);
    }
    assert.equal(urlRedacaoAprovaUfu('2019-2', 'C'), 'https://aprova-ufu.sunsalesystem.com.br/redacao/2019-2-situacao-c?utm_source=questoesaqui&utm_medium=redacao');
});
