import test from 'node:test';
import assert from 'node:assert/strict';
import enem from '../src/data/enem/edicoesEnem.js';
import conteudoExames from '../src/data/exames/index.js';
import tiposProva from '../src/pages/client/Provas/ProvasPage/tiposProva.js';
import { cardsEdicoes, iconeLink, linkPrincipal, proximasEdicoes } from '../src/utils/exames.js';
import { tipoPage } from '../src/utils/prerender.js';
import { tipoDescription, tipoTitle } from '../src/utils/seo.js';

const titulos = (exame, hoje) => proximasEdicoes(conteudoExames[exame].calendario, hoje).map((edicao) => edicao.titulo);

test('cada conteúdo pertence a um tipo de prova e tem links e datas válidos', () => {
    for (const [descricao, conteudo] of Object.entries(conteudoExames)) {
        assert.ok(tiposProva.some((tipo) => tipo.descricao === descricao), descricao);
        assert.ok(conteudo.titulo.length <= 55 && conteudo.descricao.length <= 165, descricao);
        for (const edicao of [...conteudo.calendario, ...conteudo.edicoes]) {
            assert.ok(edicao.links.length > 0 && edicao.links.every((link) => link.url.startsWith('https://')), edicao.titulo);
            assert.equal(new Set(edicao.links.map((link) => link.url)).size, edicao.links.length, edicao.titulo);
            assert.ok(edicao.datas.every((data) => /^\d{4}-\d{2}-\d{2}$/.test(data.date)), edicao.titulo);
        }
    }
});

test('a edição sai das próximas datas depois da última data', () => {
    assert.deepEqual(titulos('OAB', '2027-04-07'), ['48º Exame de Ordem', '49º Exame de Ordem', '50º Exame de Ordem']);
    assert.deepEqual(titulos('OAB', '2027-04-08'), ['49º Exame de Ordem', '50º Exame de Ordem']);
    assert.deepEqual(titulos('CFC', '2027-03-15'), ['2º Exame de Suficiência de 2027', '3º Exame de Suficiência de 2027']);
    assert.deepEqual(titulos('CFC', '2028-01-01'), []);
    assert.deepEqual(titulos('ITA', '2027-01-10'), ['Vestibular ITA 2027']);
    assert.deepEqual(titulos('ITA', '2027-01-11'), []);
    assert.deepEqual(titulos('Fuvest', '2027-03-22'), ['Vestibular Fuvest 2027']);
    assert.deepEqual(titulos('Fuvest', '2027-03-23'), []);
});

test('o pré-render traz regras, edições e dúvidas só para quem tem conteúdo', () => {
    const cfc = tipoPage(tiposProva.find((tipo) => tipo.descricao === 'CFC'), [], []);
    assert.match(cfc.body, /25 acertos/);
    assert.match(cfc.body, /Dúvidas comuns/);
    assert.match(cfc.body, /cfc-edital-2026\.3/);
    const ita = tipoPage(tiposProva.find((tipo) => tipo.descricao === 'ITA'), [], []);
    assert.match(ita.body, /Vestibular ITA 2020 – 1ª fase: 01\/12\/2019[^<]*Nota de corte: 6,4666/);
    const fuvest = tipoPage(tiposProva.find((tipo) => tipo.descricao === 'Fuvest'), [], []);
    assert.match(fuvest.body, /Obras obrigatórias de 2028/);
    assert.match(fuvest.body, /Vestibular Fuvest 2020 – 1ª fase: 24\/11\/2019[^<]*Corte de Medicina \(São Paulo\): 78 de 90/);
    const cpa = tipoPage(tiposProva.find((tipo) => tipo.descricao === 'CPA'), [], []);
    assert.match(cpa.body, /35 acertos/);
    assert.match(cpa.body, /CPA-20 – Tinha 60 questões/);
    const detran = tiposProva.find((tipo) => tipo.descricao === 'Detran');
    assert.doesNotMatch(tipoPage(detran, [], []).body, /Dúvidas comuns/);
    assert.equal(tipoTitle(detran), 'Provas Detran');
    assert.match(tipoDescription(detran), /Provas anteriores de Detran/);
});

test('a edição em andamento vira um único card com as próximas datas', () => {
    const [fuvest] = cardsEdicoes(conteudoExames.Fuvest, '2026-12-25');
    assert.equal(fuvest.titulo, 'Vestibular Fuvest 2027');
    assert.equal(fuvest.situacao, 'Resultados');
    assert.deepEqual(fuvest.datas.slice(0, 3).map((data) => data.label), ['1ª fase', '2ª fase', '1ª chamada']);
    assert.equal(cardsEdicoes(conteudoExames.Fuvest, '2027-03-23')[0].situacao, undefined);
    assert.deepEqual(cardsEdicoes(conteudoExames.OAB, '2026-12-25').slice(0, 4).map((card) => card.titulo), ['48º Exame de Ordem', '49º Exame de Ordem', '50º Exame de Ordem', '47º Exame de Ordem Unificado']);
    for (const [descricao, conteudo] of [...Object.entries(conteudoExames), ['ENEM', enem]]) {
        const cards = cardsEdicoes(conteudo, '2026-12-25');
        assert.equal(new Set(cards.map((card) => card.titulo)).size, cards.length, descricao);
        for (const card of cards) {
            assert.equal(new Set(card.links.map((link) => link.url)).size, card.links.length, card.titulo);
            assert.equal(new Set(card.datas.map((data) => data.label)).size, card.datas.length, card.titulo);
            assert.ok(card.links.every((link) => linkPrincipal(link) || iconeLink(link) !== 'bi-box-arrow-up-right'), card.titulo);
        }
    }
});
