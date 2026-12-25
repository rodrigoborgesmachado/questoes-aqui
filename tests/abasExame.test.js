import test from 'node:test';
import assert from 'node:assert/strict';
import enem from '../src/data/enem/edicoesEnem.js';
import tiposProva from '../src/pages/client/Provas/ProvasPage/tiposProva.js';
import { abaDoTipo, abasDoTipo, aprovaDoTipo, atalhosDoTipo, conteudoDoTipo, parametrosDaAba } from '../src/utils/abasExame.js';
import { proximasEdicoes } from '../src/utils/exames.js';

const ids = (tipo) => abasDoTipo(tipo).map((aba) => aba.id);

test('cada exame tem as abas esperadas e os demais tipos ficam sem abas', () => {
    assert.deepEqual(ids('UFU'), ['provas', 'vestibulares', 'notas-de-corte', 'redacao']);
    assert.deepEqual(ids('IFTM'), ['provas', 'processos', 'notas-de-corte']);
    assert.deepEqual(ids('ENEM'), ['provas', 'edicoes', 'redacao', 'como-funciona']);
    for (const tipo of ['ITA', 'Fuvest', 'OAB', 'CFC', 'CPA']) {
        assert.deepEqual(ids(tipo), ['provas', 'edicoes', 'como-funciona'], tipo);
    }
    assert.deepEqual(ids('Detran'), []);
    assert.deepEqual(ids(''), []);
});

test('aba inválida, ausente ou de outro exame volta para provas', () => {
    assert.equal(abaDoTipo('UFU', 'vestibulares'), 'vestibulares');
    assert.equal(abaDoTipo('IFTM', 'processos'), 'processos');
    assert.equal(abaDoTipo('ENEM', 'redacao'), 'redacao');
    assert.equal(abaDoTipo('IFTM', 'vestibulares'), 'provas');
    assert.equal(abaDoTipo('OAB', 'redacao'), 'provas');
    assert.equal(abaDoTipo('Detran', 'edicoes'), 'provas');
    assert.equal(abaDoTipo('UFU', null), 'provas');
});

test('quem tem aba de edições ou de regras tem conteúdo para mostrar', () => {
    for (const { descricao } of tiposProva) {
        if (ids(descricao).some((id) => id === 'edicoes' || id === 'como-funciona')) {
            const conteudo = conteudoDoTipo(descricao);
            assert.ok(conteudo.titulo && conteudo.descricao, descricao);
            assert.ok(conteudo.edicoes.length && conteudo.comoFunciona.length && conteudo.duvidas.length && conteudo.destaques.length, descricao);
        }
    }
});

test('a aba do Aprova aparece só para as marcas publicadas e não repete nos atalhos', () => {
    const tipos = tiposProva.map((tipo) => tipo.descricao);
    assert.deepEqual(tipos.filter(aprovaDoTipo), ['ENEM', 'UFU', 'IFTM', 'ITA', 'OAB']);
    assert.ok(aprovaDoTipo('IFTM').href.startsWith('https://aprova-if.sunsalesystem.com.br/'));
    assert.ok(tipos.flatMap(atalhosDoTipo).every((atalho) => atalho.path.startsWith('/')));
});

test('trocar de aba mantém os filtros e limpa a página', () => {
    assert.equal(parametrosDaAba('tipos=OAB&page=2', 'edicoes').toString(), 'tipos=OAB&aba=edicoes');
    assert.equal(parametrosDaAba('tipos=OAB&aba=edicoes', 'provas').toString(), 'tipos=OAB');
});

test('edições do Enem têm links únicos, datas válidas e tema da redação', () => {
    assert.deepEqual(enem.edicoes.map((edicao) => edicao.titulo), Array.from({ length: 12 }, (_, i) => `Enem ${2026 - i}`));
    for (const edicao of [...enem.calendario, ...enem.edicoes]) {
        assert.ok(edicao.links.every((link) => link.url.startsWith('https://')), edicao.titulo);
        assert.equal(new Set(edicao.links.map((link) => link.url)).size, edicao.links.length, edicao.titulo);
        assert.ok(edicao.datas.every((data) => /^\d{4}-\d{2}-\d{2}$/.test(data.date)), edicao.titulo);
    }
    assert.ok(enem.edicoes.every((edicao) => edicao.resumo.length > 'Tema da redação: '.length));
    assert.equal(proximasEdicoes(enem.calendario, '2027-02-02').length, 1);
    assert.equal(proximasEdicoes(enem.calendario, '2027-02-03').length, 0);
});
