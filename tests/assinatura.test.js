import test from 'node:test';
import assert from 'node:assert/strict';
import { codigoBloqueio, cpfValido, descreverMenorPreco, ehPremium, LIMITE_DIARIO, limiteDiarioAtingido, montarPlanos, PREMIUM_REQUIRED, simNao, somenteDigitos } from '../src/utils/assinatura.js';

test('only 403 responses with a known code block the user', () => {
    assert.equal(codigoBloqueio({ response: { status: 403, data: { message: PREMIUM_REQUIRED } } }), PREMIUM_REQUIRED);
    assert.equal(codigoBloqueio({ response: { status: 403, data: { message: LIMITE_DIARIO } } }), LIMITE_DIARIO);
    assert.equal(codigoBloqueio({ response: { status: 403, data: { message: 'Outro erro' } } }), null);
    assert.equal(codigoBloqueio({ response: { status: 500, data: { message: LIMITE_DIARIO } } }), null);
    assert.equal(codigoBloqueio(new Error('rede')), null);
});

test('cpf is validated by its check digits', () => {
    assert.equal(somenteDigitos('123.456.789-09'), '12345678909');
    assert.equal(cpfValido('123.456.789-09'), true);
    assert.equal(cpfValido('123.456.789-00'), false);
    assert.equal(cpfValido('111.111.111-11'), false);
    assert.equal(cpfValido('1234'), false);
});

test('plans are ordered by duration with the saving over the monthly price', () => {
    const planos = montarPlanos([
        { Key: 'questoes-aqui-anual', Name: 'Anual', Amount: 179, Durationdays: 365 },
        { Key: 'questoes-aqui-montly', Name: 'Mensal', Amount: 19.9, Durationdays: 30 },
        { Key: 'questoes-aqui-semestral', Name: 'Semestral', Amount: 99.9, Durationdays: 180 },
        { Key: 'gratis', Name: 'Grátis', Amount: 0, Durationdays: 30 },
    ]);

    assert.deepEqual(planos.map((plano) => [plano.chave, plano.meses, plano.economia, plano.destaque]), [
        ['questoes-aqui-montly', 1, 0, false],
        ['questoes-aqui-semestral', 6, 16, false],
        ['questoes-aqui-anual', 12, 25, true],
    ]);
    assert.deepEqual(montarPlanos(), []);
});

test('lowest price is shown per month and hidden without plans', () => {
    const mensal = { Key: 'mensal', Name: 'Mensal', Amount: 19.9, Durationdays: 30 };
    const anual = { Key: 'anual', Name: 'Anual', Amount: 179, Durationdays: 365 };
    assert.match(descreverMenorPreco(montarPlanos([mensal, anual])), /^A partir de R\$\s14,92 por mês no plano anual$/);
    assert.match(descreverMenorPreco(montarPlanos([mensal])), /^R\$\s19,90 por mês$/);
    assert.equal(descreverMenorPreco([]), '');
});

test('admins and active subscriptions are premium', () => {
    assert.equal(ehPremium({ active: true }, false), true);
    assert.equal(ehPremium({ active: false }, true), true);
    assert.equal(ehPremium({ active: false }, false), false);
    assert.equal(ehPremium(null, false), false);
});

test('daily limit only blocks free users that already reached it', () => {
    assert.equal(limiteDiarioAtingido(false, 20, 20), true);
    assert.equal(limiteDiarioAtingido(false, 21, 20), true);
    assert.equal(limiteDiarioAtingido(false, 19, 20), false);
    assert.equal(limiteDiarioAtingido(false, null, 20), false);
    assert.equal(limiteDiarioAtingido(true, 20, 20), false);
});

test('subscription flags show dash when the status is unknown', () => {
    assert.equal(simNao(true), 'Sim');
    assert.equal(simNao(false), 'Não');
    assert.equal(simNao(null), '-');
    assert.equal(simNao(undefined), '-');
});
