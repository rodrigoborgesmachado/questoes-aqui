import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { draftRequest, essayRequest, exameDaTentativa, exames, normalizeEssayCorrection, propostasUfu, redacaoUrl, temRedacoes } from '../src/utils/redacao.js';
import { essayTexts } from '../src/data/ufu/essayTexts.js';
import { essayTexts as essayTextsEnem } from '../src/data/enem/essayTexts.js';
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

const enemCorrection = () => {
    const { criterios, ...rest } = structuredClone(essayCorrection);
    const nota = (pontuacao) => ({ ...criterios.propostaTematica, pontuacao });
    return { ...rest, notaTotal: 720, notaMaxima: 1000, percentualAproveitamento: 72, versaoMatriz: 'enem-inep-competencias-v1',
        criterios: { competencia1: nota(160), competencia2: nota(160), competencia3: nota(120), competencia4: nota(160), competencia5: nota(120) } };
};

test('todos os temas do Enem têm material completo, sem situação na URL e com imagens locais', () => {
    const { propostas } = exames.enem;
    assert.equal(propostas.length, 12);
    assert.deepEqual(propostas.map((e) => e.id), ['2026', '2025', '2024', '2023', '2022', '2021', '2020', '2019', '2018', '2017', '2016', '2015']);
    for (const entry of propostas) {
        const edition = essayTextsEnem[entry.process.period];
        const request = essayRequest(entry, edition, 'Minha redação de teste.');
        assert.equal(request.tema, entry.proposal.theme);
        assert.ok(request.proposta.includes(entry.proposal.theme));
        assert.ok(request.textosMotivadores.length);
        for (const line of edition.U.prompt) {
            const image = line.match(/^!\[.*\]\((.*)\)$/);
            if (image) assert.ok(existsSync(new URL(`../public${image[1]}`, import.meta.url)), image[1]);
        }
    }
    const draft = draftRequest(propostas[1], essayTextsEnem[2025], '', 2, exames.enem);
    assert.equal(draft.instituicao, 'enem');
    assert.equal(draft.exame, 'enem');
    assert.equal(draft.propostaId, '2025');
    assert.equal(redacaoUrl({ instituicao: 'enem', propostaId: '2025', id: 'x' }), '/redacao/enem/2025?tentativa=x');
});

test('a correção do Enem usa as cinco competências na escala de 1000 pontos', () => {
    assert.equal(normalizeEssayCorrection(enemCorrection(), exames.enem).notaTotal, 720);
    assert.equal(normalizeEssayCorrection({ ...enemCorrection(), anulada: true, motivosAnulacao: [{ codigo: 'FUGA_TOTAL_TEMA', justificativa: 'O texto não trata do tema.', trechoOriginal: 'Os livro transforma vidas.' }], notaTotal: 0, percentualAproveitamento: 0 }, exames.enem).notaTotal, 0);
    assert.throws(() => normalizeEssayCorrection(enemCorrection()), /inválido/);
    assert.throws(() => normalizeEssayCorrection(essayCorrection, exames.enem), /inválido/);
    assert.throws(() => normalizeEssayCorrection({ ...enemCorrection(), notaTotal: 700 }, exames.enem), /inválido/);
    const acimaDoMaximo = enemCorrection();
    acimaDoMaximo.criterios.competencia1.pontuacao = 240;
    assert.throws(() => normalizeEssayCorrection(acimaDoMaximo, exames.enem), /inválido/);
    assert.equal(exameDaTentativa({ instituicao: 'enem' }), exames.enem);
    assert.equal(exameDaTentativa({ instituicao: 'ufu' }), exames.ufu);
});

test('o resumo de redação só aparece no painel quando há rascunhos ou correções', () => {
    assert.equal(temRedacoes(null), false);
    assert.equal(temRedacoes({ rascunhos: 0, corrigidas: 0 }), false);
    assert.equal(temRedacoes({ rascunhos: 1, corrigidas: 0 }), true);
    assert.equal(temRedacoes({ rascunhos: 0, corrigidas: 2 }), true);
});
