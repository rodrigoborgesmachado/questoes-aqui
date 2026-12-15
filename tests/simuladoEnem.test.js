import test from 'node:test';
import assert from 'node:assert/strict';
import { alternarRevisao, anoDaProvaEnem, avisoFinalizar, contarRespondidas, corPadrao, coresRegulares, descreverEtapa, formatarLimite, formatarNota, formatarRelogio, indiceInicial, linguasDisponiveis, mapearQuestoes, montarEtapas, montarNotas, montarOrdem, numerarQuestao, primeiraEmBranco, restanteAte, temLinguagens, tentativaParaContinuar } from '../src/utils/simuladoEnem.js';

const posicoes = [
    { codigoQuestao: 1, cor: 'AZUL', numeroCaderno: 1, posicao: 1, lingua: 'Ingles' },
    { codigoQuestao: 2, cor: 'AZUL', numeroCaderno: 1, posicao: 1, lingua: 'Espanhol' },
    { codigoQuestao: 3, cor: 'AZUL', numeroCaderno: 1, posicao: 7, lingua: null },
    { codigoQuestao: 4, cor: 'AZUL', numeroCaderno: 1, posicao: 6, lingua: null },
    { codigoQuestao: 3, cor: 'AMARELO', numeroCaderno: 2, posicao: 6, lingua: null },
    { codigoQuestao: 4, cor: 'AMARELO', numeroCaderno: 2, posicao: 7, lingua: null },
    { codigoQuestao: 1, cor: 'AMARELO', numeroCaderno: 2, posicao: 1, lingua: 'Ingles' },
    { codigoQuestao: 3, cor: 'VERDE', numeroCaderno: 4, posicao: 8, lingua: null },
    { codigoQuestao: 3, cor: 'LARANJA', numeroCaderno: 9, posicao: 6, lingua: null },
];

test('only days with Linguagens ask for the foreign language', () => {
    assert.equal(temLinguagens({ ano: 2017, dia: 1 }), true);
    assert.equal(temLinguagens({ ano: 2017, dia: 2 }), false);
    assert.equal(temLinguagens({ ano: 2016, dia: 2 }), true);
    assert.equal(temLinguagens({ ano: 2015, dia: 1 }), false);
    assert.equal(temLinguagens(null), false);
});

test('languages come from the registered questions', () => {
    assert.deepEqual(linguasDisponiveis(posicoes), ['Ingles', 'Espanhol']);
    assert.deepEqual(linguasDisponiveis(posicoes.filter((item) => item.lingua !== 'Espanhol')), ['Ingles']);
});

test('only regular colors are offered, blue first by default', () => {
    const cores = coresRegulares(posicoes);
    assert.deepEqual(cores, [{ cor: 'AZUL', numeroCaderno: 1 }, { cor: 'AMARELO', numeroCaderno: 2 }]);
    assert.equal(corPadrao(cores), 'AZUL');
    assert.equal(corPadrao([{ cor: 'AMARELO', numeroCaderno: 5 }]), 'AMARELO');
});

test('order follows the chosen color and language', () => {
    assert.deepEqual(montarOrdem(posicoes, 'AZUL', 'Espanhol'), [{ codigoQuestao: 2, posicao: 1 }, { codigoQuestao: 4, posicao: 6 }, { codigoQuestao: 3, posicao: 7 }]);
    assert.deepEqual(montarOrdem(posicoes, 'AMARELO', 'Ingles').map((item) => item.codigoQuestao), [1, 3, 4]);
});

test('question shows the number of the chosen booklet', () => {
    const questao = numerarQuestao({ numeroQuestao: 93, campoQuestao: '<b>Questão 93</b><br><br>Texto' }, 101);
    assert.equal(questao.numeroQuestao, 101);
    assert.equal(questao.numeroQuestaoProva, 93);
    assert.equal(questao.campoQuestao, '<b>Questão 101</b><br><br>Texto');
});

test('score is formatted with one decimal', () => {
    assert.equal(formatarNota(657.44), '657,4');
    assert.equal(formatarNota(null), '-');
});

test('as áreas de cada dia mudam com o formato do Enem', () => {
    assert.equal(descreverEtapa('dia1', 2016).conteudo, 'Ciências Humanas e Ciências da Natureza');
    assert.equal(descreverEtapa('dia1', 2017).conteudo, 'Linguagens e Ciências Humanas');
    assert.equal(descreverEtapa('dia2', 2016).conteudo, 'Linguagens e Matemática');
    assert.equal(descreverEtapa('redacao', 2023).titulo, 'Redação');
});

test('as três etapas aparecem mesmo antes da primeira tentativa', () => {
    const ano = { limiteDia1: 16200, limiteDia2: 18000, limiteRedacao: 3600 };
    const vazias = montarEtapas(ano, null);
    assert.deepEqual(vazias.map((item) => [item.etapa, item.situacao, item.limiteSegundos]), [['dia1', 'pendente', 16200], ['dia2', 'pendente', 18000], ['redacao', 'pendente', 3600]]);
    const etapas = montarEtapas(ano, { etapas: [{ etapa: 'dia2', situacao: 'concluida', codigoSimulado: 9 }] });
    assert.deepEqual(etapas.map((item) => item.situacao), ['pendente', 'concluida', 'pendente']);
});

test('o tempo restante usa o prazo e nunca fica negativo', () => {
    assert.equal(restanteAte(10_000, 4_500), 6);
    assert.equal(restanteAte(10_000, 10_000), 0);
    assert.equal(restanteAte(10_000, 60_000), 0);
    assert.equal(formatarRelogio(16199), '04:29:59');
    assert.equal(formatarRelogio(-5), '00:00:00');
    assert.equal(formatarLimite(16200), '4h 30min');
    assert.equal(formatarLimite(18000), '5h');
    assert.equal(formatarLimite(0), '0min');
});

test('ao voltar, a prova abre na primeira questão em branco', () => {
    const ordem = [{ codigoQuestao: 7 }, { codigoQuestao: 3 }, { codigoQuestao: 5 }];
    assert.equal(primeiraEmBranco(ordem, {}), 0);
    assert.equal(primeiraEmBranco(ordem, { 7: 71, 5: 51 }), 1);
    assert.equal(primeiraEmBranco(ordem, { 7: 71, 3: 31, 5: 51 }), 3);
    assert.equal(contarRespondidas(ordem, { 7: 71, 99: 1 }), 1);
});

test('o resultado parcial mostra as cinco notas e deixa vazias as que faltam', () => {
    const notas = montarNotas({ areas: [{ area: 'CH', nota: 600.5, margem: 20, acertos: 30, questoes: 45, aproximada: false, avisos: [] }], notaRedacao: 0 });
    assert.deepEqual(notas.map((item) => [item.chave, item.nota]), [['LC', null], ['CH', 600.5], ['CN', null], ['MT', null], ['RED', 0]]);
    assert.deepEqual(montarNotas(null).map((item) => item.nota), [null, null, null, null, null]);
});

test('o mapa separa as áreas e mostra a situação de cada questão', () => {
    const ordem = [{ codigoQuestao: 7, posicao: 135 }, { codigoQuestao: 3, posicao: 136 }, { codigoQuestao: 5, posicao: 137 }];
    const mapa = mapearQuestoes(ordem, { 3: 31 }, [5], 'dia2', 2023);
    assert.deepEqual(mapa.map((item) => [item.area, item.questoes.map((questao) => questao.posicao)]), [['CN', [135]], ['MT', [136, 137]]]);
    assert.deepEqual(mapa[1].questoes.map((item) => [item.indice, item.respondida, item.revisar]), [[1, true, false], [2, false, true]]);
    assert.deepEqual(mapearQuestoes([{ codigoQuestao: 1, posicao: 45 }, { codigoQuestao: 2, posicao: 46 }], {}, [], 'dia1', 2016).map((item) => [item.area, item.questoes.length]), [['CH', 1], ['CN', 1]]);
});

test('trocar a resposta não muda a quantidade de respondidas', () => {
    const ordem = [{ codigoQuestao: 7, posicao: 1 }, { codigoQuestao: 3, posicao: 2 }];
    const respostas = { 7: 71 };
    const trocadas = { ...respostas, 7: 72 };
    assert.equal(contarRespondidas(ordem, trocadas), 1);
    assert.equal(mapearQuestoes(ordem, trocadas, [], 'dia1', 2023)[0].questoes[0].respondida, true);
});

test('marcar para revisar liga e desliga', () => {
    assert.deepEqual(alternarRevisao([], 7), [7]);
    assert.deepEqual(alternarRevisao([7, 3], 7), [3]);
});

test('ao recarregar, a prova volta na questão em que o usuário estava', () => {
    const ordem = [{ codigoQuestao: 7 }, { codigoQuestao: 3 }, { codigoQuestao: 5 }];
    assert.equal(indiceInicial(ordem, {}, 5), 2);
    assert.equal(indiceInicial(ordem, { 7: 71 }, 0), 1);
    assert.equal(indiceInicial(ordem, { 7: 71, 3: 31, 5: 51 }, 0), 2);
});

test('a confirmação mostra as questões em branco e as marcadas', () => {
    assert.equal(avisoFinalizar(0, 0), 'Depois de finalizar, não dá para voltar à prova.');
    assert.match(avisoFinalizar(1, 2), /^1 questão está em branco e conta como erro na nota\. 2 questões estão marcadas para revisar\./);
});

test('continuar prioriza a prova em andamento e ignora tentativas substituídas', () => {
    const etapas = (...situacoes) => ['dia1', 'dia2', 'redacao'].map((etapa, indice) => ({ etapa, situacao: situacoes[indice] }));
    const parcial = { id: 'a', ano: 2023, concluido: false, etapas: etapas('concluida', 'pendente', 'pendente') };
    const emProva = { id: 'b', ano: 2022, concluido: false, etapas: etapas('concluida', 'andamento', 'pendente') };
    const concluida = { id: 'c', ano: 2023, concluido: true, etapas: etapas('concluida', 'concluida', 'concluida') };
    assert.deepEqual(tentativaParaContinuar([parcial, emProva]), { ano: 2022, etapa: 'dia2', concluidas: 1, url: '/enem/simular/2022/b/dia2' });
    assert.equal(tentativaParaContinuar([parcial]).url, '/enem/simular/2023?tentativa=a');
    assert.equal(tentativaParaContinuar([concluida, parcial]), null);
    assert.equal(tentativaParaContinuar([{ id: 'd', ano: 2021, concluido: false, etapas: etapas('pendente', 'pendente', 'pendente') }]), null);
    assert.equal(tentativaParaContinuar([]), null);
});

test('só as provas do ano completo trocam o simulado avulso', () => {
    const anos = [{ ano: 2023, codigoProvaDia1: 129, codigoProvaDia2: 136 }, { ano: 2022, codigoProvaDia1: 64, codigoProvaDia2: 83 }];
    assert.equal(anoDaProvaEnem(anos, 136), 2023);
    assert.equal(anoDaProvaEnem(anos, '64'), 2022);
    assert.equal(anoDaProvaEnem(anos, 189), null);
    assert.equal(anoDaProvaEnem([], 129), null);
});
