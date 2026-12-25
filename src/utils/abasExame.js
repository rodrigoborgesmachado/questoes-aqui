import enem from '../data/enem/edicoesEnem.js';
import conteudoExames from '../data/exames/index.js';
import { ABAS_IFTM } from './processoSeletivoIftm.js';
import { ABAS_UFU } from './vestibularUfu.js';

const provas = { id: 'provas', label: 'Provas', icone: 'bi-journal-bookmark' };
const edicoes = (label) => ({ id: 'edicoes', label, icone: 'bi-calendar-event' });
const redacao = { id: 'redacao', label: 'Redação', icone: 'bi-pencil-square' };
const comoFunciona = { id: 'como-funciona', label: 'Como funciona', icone: 'bi-info-circle' };

export const ABAS_ENEM = [provas, edicoes('Edições anteriores'), redacao, comoFunciona];
const abasProcessos = [provas, edicoes('Processos anteriores'), comoFunciona];
const abasExames = [provas, edicoes('Exames anteriores'), comoFunciona];

const abasPorTipo = { UFU: ABAS_UFU, IFTM: ABAS_IFTM, ENEM: ABAS_ENEM, ITA: abasProcessos, Fuvest: abasProcessos, OAB: abasExames, CFC: abasExames, CPA: abasExames };

const marcasAprova = { IFTM: 'IF', UFU: 'UFU', ENEM: 'ENEM', OAB: 'OAB', ITA: 'ITA' };

const atalhosPorTipo = {
    ENEM: [
        { path: '/enem/simular', label: 'Simular o Enem', icone: 'bi-stopwatch', principal: true },
        { path: '/enem/como-a-nota-e-calculada', label: 'Como a nota é calculada', icone: 'bi-graph-up' },
        { path: '/sisu/notas-de-corte', label: 'Notas de corte do Sisu', icone: 'bi-bar-chart' },
        { path: '/sisu/comparar', label: 'Compare com o corte do Sisu', icone: 'bi-bullseye' },
        { path: '/sisu/calculadora-enem', label: 'Média para o Sisu', icone: 'bi-calculator' },
        { path: '/redacao/enem', label: 'Treinar redação', icone: 'bi-pen' },
    ],
    UFU: [{ path: '/redacao/ufu', label: 'Treinar redação UFU', icone: 'bi-pen' }],
};

export const abasDoTipo = (tipo) => abasPorTipo[tipo] || [];

export const abaDoTipo = (tipo, valor) => (abasDoTipo(tipo).some((aba) => aba.id === valor) ? valor : 'provas');

export const atalhosDoTipo = (tipo) => atalhosPorTipo[tipo] || [];

export const aprovaDoTipo = (tipo) => {
    const marca = marcasAprova[tipo];
    return marca ? { href: `https://aprova-${marca.toLowerCase()}.sunsalesystem.com.br/?utm_source=questoesaqui&utm_medium=provas`, label: `Aprova ${marca}` } : null;
};

export const conteudoDoTipo = (tipo) => (tipo === 'ENEM' ? enem : conteudoExames[tipo]);

export const parametrosDaAba = (anteriores, aba) => {
    const proximos = new URLSearchParams(anteriores);
    if (aba === 'provas') {
        proximos.delete('aba');
    } else {
        proximos.set('aba', aba);
    }
    proximos.delete('page');
    return proximos;
};
