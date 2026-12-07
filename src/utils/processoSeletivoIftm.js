export const ABAS_IFTM = [
    { id: 'provas', label: 'Provas', icone: 'bi-journal-bookmark' },
    { id: 'processos', label: 'Processos anteriores', icone: 'bi-calendar-event' },
    { id: 'notas-de-corte', label: 'Notas de corte', icone: 'bi-bar-chart' },
];

export const abaIftm = (valor) => (ABAS_IFTM.some((aba) => aba.id === valor) ? valor : 'provas');

const qualquerRenda = 'Escola pública, independente de renda';
const baixaRenda = 'Escola pública, baixa renda';

export const gruposIftm = {
    AC: { nome: 'Ampla concorrência', detalhe: 'Vagas abertas a todos os candidatos' },
    PCD: { nome: 'Pessoas com deficiência', detalhe: 'Reserva para pessoas com deficiência' },
    LI_EP: { nome: 'Escola pública', detalhe: qualquerRenda },
    LI_PPI: { nome: 'Pretos, pardos e indígenas', detalhe: qualquerRenda },
    LI_Q: { nome: 'Quilombolas', detalhe: qualquerRenda },
    LI_PCD: { nome: 'Pessoas com deficiência', detalhe: qualquerRenda },
    LB_EP: { nome: 'Escola pública', detalhe: baixaRenda },
    LB_PPI: { nome: 'Pretos, pardos e indígenas', detalhe: baixaRenda },
    LB_Q: { nome: 'Quilombolas', detalhe: baixaRenda },
    LB_PCD: { nome: 'Pessoas com deficiência', detalhe: baixaRenda },
};

const ordenar = (lista) => [...new Set(lista)].sort((a, b) => a.localeCompare(b, 'pt-BR'));

export const cursosIftm = (notas = []) => ordenar(notas.map((nota) => nota.course));

export const campiIftm = (notas = [], curso = '') => ordenar(notas.filter((nota) => nota.course === curso).map((nota) => nota.campus));

export const notasCorteIftmPorAno = (notas = [], anos = [], curso = '', campus = '') => anos
    .map((ano) => ({
        ...ano,
        rows: notas
            .filter((nota) => nota.period === ano.period && nota.course === curso && (!campus || nota.campus === campus))
            .sort((a, b) => a.campus.localeCompare(b.campus, 'pt-BR')),
    }))
    .filter((ano) => ano.rows.length > 0);

export const gruposDaNota = (nota) => Object.keys(gruposIftm).filter((sigla) => sigla in nota.cutoffs);

export const percentualAcertos = (pontos, questoes) => (questoes ? Math.round((pontos / questoes) * 100) : null);

export const formatarPontos = (valor) => `${valor.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} ${valor === 1 ? 'ponto' : 'pontos'}`;
