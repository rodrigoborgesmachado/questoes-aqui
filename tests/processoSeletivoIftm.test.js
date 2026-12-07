import test from 'node:test';
import assert from 'node:assert/strict';
import processosIftm from '../src/data/iftm/processosIftm.js';
import { anosNotasCorteIftm, notasCorteIftm } from '../src/data/iftm/notasCorteIftm.js';
import { ordenarProcessos, statusProcessoLabels } from '../src/utils/vestibularUfu.js';
import { abaIftm, campiIftm, cursosIftm, formatarPontos, gruposDaNota, gruposIftm, notasCorteIftmPorAno, percentualAcertos } from '../src/utils/processoSeletivoIftm.js';

test('aba inválida ou ausente volta para provas', () => {
    assert.equal(abaIftm('processos'), 'processos');
    assert.equal(abaIftm('notas-de-corte'), 'notas-de-corte');
    assert.equal(abaIftm('vestibulares'), 'provas');
    assert.equal(abaIftm(null), 'provas');
});

test('processos do IFTM ficam do mais recente para o mais antigo', () => {
    const ordenados = ordenarProcessos(processosIftm);
    assert.equal(ordenados[0].period, '2027/1');
    assert.equal(ordenados.at(-1).period, '2015/1');
});

test('dados dos processos têm status conhecido, links e página oficial', () => {
    assert.equal(processosIftm.length, 13);
    for (const processo of processosIftm) {
        assert.ok(statusProcessoLabels[processo.status], processo.id);
        assert.ok(processo.links.length > 0, processo.id);
        assert.ok(processo.officialUrl.startsWith('https://'), processo.id);
    }
});

test('notas de corte filtram por curso e campus e agrupam por ano', () => {
    const notas = [
        { period: '2026/1', campus: 'Uberlândia', course: 'Informática', cutoffs: { AC: 20 } },
        { period: '2026/1', campus: 'Ituiutaba', course: 'Informática', cutoffs: { LB_EP: 12, AC: 18 } },
        { period: '2025/1', campus: 'Uberaba', course: 'Agropecuária', cutoffs: { AC: 15 } },
    ];
    const anos = [{ period: '2026/1' }, { period: '2025/1' }];
    assert.deepEqual(cursosIftm(notas), ['Agropecuária', 'Informática']);
    assert.deepEqual(campiIftm(notas, 'Informática'), ['Ituiutaba', 'Uberlândia']);
    assert.deepEqual(campiIftm(notas, ''), []);
    assert.deepEqual(notasCorteIftmPorAno(notas, anos, 'Informática').map((ano) => [ano.period, ano.rows.map((nota) => nota.campus)]), [['2026/1', ['Ituiutaba', 'Uberlândia']]]);
    assert.deepEqual(notasCorteIftmPorAno(notas, anos, 'Informática', 'Uberlândia')[0].rows.length, 1);
    assert.deepEqual(notasCorteIftmPorAno(notas, anos, ''), []);
    assert.deepEqual(gruposDaNota(notas[1]), ['AC', 'LB_EP']);
});

test('percentual só existe quando o ano tem o número de questões', () => {
    assert.equal(percentualAcertos(12, 30), 40);
    assert.equal(percentualAcertos(12, null), null);
    assert.equal(formatarPontos(1), '1 ponto');
    assert.equal(formatarPontos(14.4), '14,4 pontos');
});

test('dados das notas de corte usam anos e grupos conhecidos', () => {
    const periodos = new Set(anosNotasCorteIftm.map((ano) => ano.period));
    assert.equal(notasCorteIftm.length, 68);
    for (const nota of notasCorteIftm) {
        assert.ok(periodos.has(nota.period), nota.period);
        for (const sigla of Object.keys(nota.cutoffs)) {
            assert.ok(gruposIftm[sigla], sigla);
        }
    }
});
