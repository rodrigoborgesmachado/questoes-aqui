import test from 'node:test';
import assert from 'node:assert/strict';
import conteudoExames from '../src/data/exames/index.js';
import tiposProva from '../src/pages/client/Provas/ProvasPage/tiposProva.js';
import { proximasEdicoes } from '../src/utils/exames.js';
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
    const cpa = tiposProva.find((tipo) => tipo.descricao === 'CPA');
    assert.doesNotMatch(tipoPage(cpa, [], []).body, /Dúvidas comuns/);
    assert.equal(tipoTitle(cpa), 'Provas CPA');
    assert.match(tipoDescription(cpa), /Provas anteriores de CPA/);
});
