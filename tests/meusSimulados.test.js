import test from 'node:test';
import assert from 'node:assert/strict';
import { descreverEvolucao, descreverTentativa, formatarTempoProva, resumirSimulados, tentativasIniciadas } from '../src/utils/meusSimulados.js';

const tentativa = (id, ano, situacoes, extra = {}) => ({
    id, ano, created: '2026-12-01T10:00:00', concluido: situacoes.every((item) => item === 'concluida'), notaRedacao: null, media: null,
    etapas: ['dia1', 'dia2', 'redacao'].map((etapa, indice) => ({ etapa, situacao: situacoes[indice], statusRedacao: etapa === 'redacao' && situacoes[indice] === 'concluida' ? 'corrigida' : null })),
    ...extra,
});
const concluida = ['concluida', 'concluida', 'concluida'];

test('a prova em andamento leva direto à etapa e mostra o tempo restante', () => {
    const atual = tentativa('a', 2023, ['concluida', 'andamento', 'pendente']);
    atual.etapas[1].restanteSegundos = 4800;
    const descricao = descreverTentativa(atual);
    assert.equal(descricao.acao, 'Continuar');
    assert.equal(descricao.url, '/enem/simular/2023/a/dia2');
    assert.equal(descricao.restante, '1h 20min');
    assert.equal(descricao.concluidas, 1);
});

test('a redação sem correção fica pendente e sem média', () => {
    const atual = tentativa('a', 2023, concluida);
    atual.etapas[2].statusRedacao = 'rascunho';
    const descricao = descreverTentativa(atual);
    assert.equal(descricao.aguardandoCorrecao, true);
    assert.equal(descricao.etapas[2].situacao, 'Aguardando correção');
    assert.equal(descricao.acao, 'Corrigir a redação');
});

test('só a tentativa mais recente do ano oferece continuar', () => {
    const nova = tentativa('b', 2023, ['concluida', 'pendente', 'pendente']);
    const antiga = tentativa('a', 2023, ['concluida', 'pendente', 'pendente']);
    assert.equal(descreverTentativa(nova, [nova, antiga]).acao, 'Continuar');
    assert.equal(descreverTentativa(antiga, [nova, antiga]).acao, 'Ver resultado');
    assert.equal(descreverTentativa(antiga, [nova, antiga]).url, '/enem/simular/2023?tentativa=a');
});

test('o resumo conta o Enem completo como um simulado e traz a melhor média', () => {
    const lista = [tentativa('a', 2023, concluida, { notaRedacao: 800, media: 640.2 }), tentativa('b', 2018, concluida, { notaRedacao: 840, media: 642.4 }), tentativa('c', 2022, ['pendente', 'pendente', 'pendente'])];
    assert.equal(tentativasIniciadas(lista).length, 2);
    assert.deepEqual(resumirSimulados({ total: 3, tempoTotal: 5430 }, lista), { quantidade: 5, tempo: '1h 31min', melhorMedia: { media: 642.4, ano: 2018 } });
    assert.deepEqual(resumirSimulados({ total: 0, tempoTotal: 0 }, []), { quantidade: 0, tempo: '-', melhorMedia: null });
});

test('o tempo aparece em horas e minutos, com no mínimo um minuto', () => {
    assert.equal(formatarTempoProva(4810), '1h 20min');
    assert.equal(formatarTempoProva(12), '1min');
    assert.equal(formatarTempoProva(7200), '2h');
});

test('a evolução só existe quando há simulado anterior da mesma prova', () => {
    assert.equal(descreverEvolucao({ percentual: 50, percentualAnterior: null }), null);
    assert.equal(descreverEvolucao({ percentual: 75, percentualAnterior: 50 }).texto, '+25% em relação à última vez');
    assert.equal(descreverEvolucao({ percentual: 0, percentualAnterior: 10 }).texto, '-10% em relação à última vez');
    assert.equal(descreverEvolucao({ percentual: 10, percentualAnterior: 10 }).texto, 'Mesmo resultado da última vez');
});
