import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { draftRequest, essayRequest, normalizeEssayCorrection, propostasUfu, redacaoUrl } from '../src/utils/redacao.js';
import { essayTexts } from '../src/data/ufu/essayTexts.js';
import { essayCorrection } from './fixtures/essayCorrection.js';

test('todas as propostas UFU têm material completo, identificadores únicos e imagens locais', () => {
    assert.equal(propostasUfu.length, 22);
    assert.equal(new Set(propostasUfu.map((e) => e.id)).size, 22);
    assert.ok(propostasUfu.some((e) => e.proposal.situation === 'C'));
    for (const entry of propostasUfu) {
        const edition = essayTexts[entry.process.period];
        const request = essayRequest(entry, edition, 'Minha redação de teste.');
        assert.ok(request.proposta.includes(edition[entry.proposal.situation].command));
        assert.ok(request.textosMotivadores.length);
        assert.ok(!JSON.stringify(request).includes(edition[entry.proposal.situation].example.text.join('\n')));
        for (const line of edition[entry.proposal.situation].prompt) {
            const image = line.match(/^!\[.*\]\((.*)\)$/);
            if (image) assert.ok(existsSync(new URL(`../public${image[1]}`, import.meta.url)), image[1]);
        }
    }
});

test('rascunhos vazios são permitidos e vinculam usuário pelo servidor, instituição, exame e proposta', () => {
    const entry = propostasUfu[0];
    const draft = draftRequest(entry, essayTexts[entry.process.period], '', 4);
    assert.equal(draft.texto, '');
    assert.equal(draft.instituicao, 'ufu');
    assert.equal(draft.exame, 'vestibular');
    assert.equal(draft.propostaId, entry.id);
    assert.equal(draft.versao, 4);
    assert.equal(draft.codigoUsuario, undefined);
    assert.equal(draft.correcao, undefined);
    assert.throws(() => essayRequest(entry, essayTexts[entry.process.period], ''), /Escreva/);
    assert.throws(() => draftRequest(entry, essayTexts[entry.process.period], 'a'.repeat(20001)), /20.000/);
});

test('avaliações inconsistentes não exibem notas inventadas', () => {
    assert.equal(normalizeEssayCorrection(essayCorrection).notaTotal, 65);
    assert.throws(() => normalizeEssayCorrection({ ...essayCorrection, notaTotal: 80 }), /inválido/);
    assert.throws(() => normalizeEssayCorrection({ ...essayCorrection, notaMaxima: 1000 }), /inválido/);
    assert.throws(() => normalizeEssayCorrection({ ...essayCorrection, criterios: {} }), /inválido/);
    assert.equal(redacaoUrl({ propostaId: '2026-2-situacao-a', id: 'id teste' }), '/redacao/ufu/2026-2-situacao-a?tentativa=id%20teste');
});

test('aceita o contrato da avaliação de 72 pontos retornada pela API', () => {
    const correction = structuredClone(essayCorrection);
    correction.notaTotal = 72;
    correction.percentualAproveitamento = 90;
    correction.criterios.generoDiscurso.pontuacao = 20;
    correction.criterios.leituraCompreensaoRepertorio.pontuacao = 8;
    correction.criterios.generoDiscurso.sugestoesMelhoria = [];
    correction.errosIdentificados = [];
    assert.equal(normalizeEssayCorrection(correction).notaTotal, 72);
});
