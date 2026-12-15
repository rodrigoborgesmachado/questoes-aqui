import test from 'node:test';
import assert from 'node:assert/strict';
import { descreverSituacao, montarNotasSisu, montarPerfil, nomeCota, nomesAreas, notasDoSimulado, PERFIL_INICIAL } from '../src/pages/client/Sisu/comparacaoSisu.js';

test('as notas aceitam vírgula e o campo vazio segue como null', () => {
    assert.deepEqual(montarNotasSisu({ redacao: '840', linguagens: '590,4', matematica: ' ' }), { redacao: 840, linguagens: 590.4, cienciasHumanas: null, cienciasNatureza: null, matematica: null });
    assert.equal(montarNotasSisu({ redacao: 0 }).redacao, 0);
});

test('notas inválidas ou ausentes são recusadas', () => {
    assert.throws(() => montarNotasSisu({ redacao: '1000,1' }), /Redação/);
    assert.throws(() => montarNotasSisu({ matematica: 'abc' }), /Matemática/);
    assert.throws(() => montarNotasSisu({ linguagens: '-1' }), /Linguagens/);
    assert.throws(() => montarNotasSisu({}), /Informe as suas notas/);
});

test('sem escola pública nenhuma cota é enviada', () => {
    const perfil = { ...PERFIL_INICIAL, baixaRenda: true, raca: 'pretoPardo', quilombola: true, deficiencia: true };
    assert.ok(Object.values(montarPerfil(perfil)).every((valor) => valor === false));
    assert.deepEqual(montarPerfil({ ...perfil, escolaPublica: true }), { escolaPublica: true, baixaRenda: true, pretoPardo: true, indigena: false, quilombola: true, deficiencia: true });
});

test('as notas do simulado preenchem a comparação', () => {
    const simulado = { notaRedacao: 840, areas: [{ area: 'LC', nota: 590.4 }, { area: 'CH', nota: 677.1 }, { area: 'CN', nota: null }, { area: 'MT', nota: 558 }] };
    const notas = notasDoSimulado(simulado);
    assert.deepEqual(notas, { redacao: '840', linguagens: '590,4', cienciasHumanas: '677,1', cienciasNatureza: '', matematica: '558' });
    assert.equal(montarNotasSisu(notas).linguagens, 590.4);
});

test('os nomes das cotas e das áreas são legíveis', () => {
    assert.equal(nomeCota('AC'), 'Ampla concorrência');
    assert.equal(nomeCota('LB_EP'), 'Escola pública · baixa renda');
    assert.equal(nomeCota('LI_PPI'), 'Escola pública · pretos, pardos ou indígenas · qualquer renda');
    assert.equal(nomesAreas(['RED', 'MEDIA']), 'Redação, média geral');
});

test('a situação nunca promete aprovação', () => {
    const texto = (modalidade) => descreverSituacao(modalidade, 2026).texto;
    assert.equal(texto({ situacao: 'acima', diferenca: 12.5 }), '12,50 pontos acima do corte de 2026');
    assert.equal(texto({ situacao: 'acima', diferenca: 0 }), 'No corte de 2026');
    assert.equal(texto({ situacao: 'perto', diferenca: -8.13 }), 'Perto: faltam 8,13 pontos');
    assert.equal(texto({ situacao: 'minima', diferenca: 30 }), 'Não atinge a nota mínima do curso');
    assert.equal(texto({ situacao: 'sem-corte', vagas: 0 }), 'Sem vagas');
    assert.equal(texto({ situacao: 'sem-corte', vagas: 2 }), 'Sem corte registrado');
});
