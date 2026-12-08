export const ABAS_UFU = [
    { id: 'provas', label: 'Provas', icone: 'bi-journal-bookmark' },
    { id: 'vestibulares', label: 'Vestibulares anteriores', icone: 'bi-calendar-event' },
    { id: 'notas-de-corte', label: 'Notas de corte', icone: 'bi-bar-chart' },
    { id: 'redacao', label: 'Redação', icone: 'bi-pencil-square' },
];

export const abaUfu = (valor) => (ABAS_UFU.some((aba) => aba.id === valor) ? valor : 'provas');

export const statusProcessoLabels = {
    abertas: 'Inscrições abertas',
    andamento: 'Em andamento',
    encerrado: 'Encerrado',
};

const valorPeriodo = (periodo) => {
    const [ano, semestre] = String(periodo).split(/[/-]/);
    return Number(ano) * 10 + (Number(semestre) || 0);
};

export const ordenarProcessos = (processos = []) => [...processos].sort((a, b) => valorPeriodo(b.period) - valorPeriodo(a.period));

const formatarDia = (valor) => valor.split('-').reverse().join('/');

export const urlRedacaoAprovaUfu = (periodo, situacao) => `https://aprova-ufu.sunsalesystem.com.br/redacao/${periodo}-situacao-${situacao.toLowerCase()}?utm_source=questoesaqui&utm_medium=redacao`;

export const formatarDataProcesso = ({ date, end }) => (end ? `${formatarDia(date)} a ${formatarDia(end)}` : formatarDia(date));

const qualquerRenda = 'Escola pública, independente de renda';
const baixaRenda = 'Escola pública, baixa renda';

export const modalidadesUfu = {
    AC: { nome: 'Ampla concorrência', detalhe: 'Vagas abertas a todos os candidatos' },
    LI_EP: { nome: 'Escola pública', detalhe: qualquerRenda },
    LI_PPI: { nome: 'Pretos, pardos e indígenas', detalhe: qualquerRenda },
    LI_Q: { nome: 'Quilombolas', detalhe: qualquerRenda },
    LI_PCD: { nome: 'Pessoas com deficiência', detalhe: qualquerRenda },
    LI_PCD_PPI: { nome: 'PcD pretas, pardas e indígenas', detalhe: qualquerRenda },
    LB_EP: { nome: 'Escola pública', detalhe: baixaRenda },
    LB_PPI: { nome: 'Pretos, pardos e indígenas', detalhe: baixaRenda },
    LB_Q: { nome: 'Quilombolas', detalhe: baixaRenda },
    LB_PCD: { nome: 'Pessoas com deficiência', detalhe: baixaRenda },
    LB_PCD_PPI: { nome: 'PcD pretas, pardas e indígenas', detalhe: baixaRenda },
    V7740: { nome: 'Refúgio ou situação similar', detalhe: 'Vagas para pessoas refugiadas, asiladas ou apátridas' },
};

export const descricaoOfertaUfu = (oferta) => [`Campus ${oferta.campus}`, oferta.shift, oferta.degree].filter(Boolean).join(' · ');

export const modalidadesDaOferta = (oferta) => Object.keys(modalidadesUfu).filter((sigla) => sigla in oferta.phase1 || sigla in oferta.final);

export const cursosUfu = (notas = [], periodo = '') => [...new Set(notas.filter((nota) => !periodo || nota.period === periodo).map((nota) => nota.course))]
    .sort((a, b) => a.localeCompare(b, 'pt-BR'));

export const ofertasUfu = (notas = [], periodo = '', curso = '') => notas
    .filter((nota) => nota.period === periodo && nota.course === curso)
    .sort((a, b) => descricaoOfertaUfu(a).localeCompare(descricaoOfertaUfu(b), 'pt-BR'));

const formatarNumero = (valor) => valor.toLocaleString('pt-BR', { maximumFractionDigits: 2 });

export const formatarAcertos = (valor) => (typeof valor === 'number' ? `${formatarNumero(valor)} ${valor === 1 ? 'acerto' : 'acertos'}` : '—');

export const formatarEscore = (valor) => (typeof valor === 'number' ? formatarNumero(valor) : '—');
