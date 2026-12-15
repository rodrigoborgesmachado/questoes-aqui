import { parseDecimal } from './sisuUtils.js';

export const AREAS_SISU = [
    { chave: 'redacao', area: 'RED', nome: 'Redação' },
    { chave: 'linguagens', area: 'LC', nome: 'Linguagens' },
    { chave: 'cienciasHumanas', area: 'CH', nome: 'Ciências Humanas' },
    { chave: 'cienciasNatureza', area: 'CN', nome: 'Ciências da Natureza' },
    { chave: 'matematica', area: 'MT', nome: 'Matemática' },
];

const NOMES_AREAS = Object.fromEntries([...AREAS_SISU.map((item) => [item.area, item.nome]), ['MEDIA', 'média geral']]);

const GRUPOS = { EP: '', PPI: 'pretos, pardos ou indígenas', PP: 'pretos ou pardos', I: 'indígenas', Q: 'quilombolas', PCD: 'pessoas com deficiência' };

export const nomeCota = (cota) => {
    if (cota === 'AC') return 'Ampla concorrência';
    const [renda, grupo] = String(cota).split('_');
    return ['Escola pública', GRUPOS[grupo], renda === 'LB' ? 'baixa renda' : 'qualquer renda'].filter(Boolean).join(' · ');
};

export const nomesAreas = (areas = []) => areas.map((area) => NOMES_AREAS[area] ?? area).join(', ');

export const PERFIL_INICIAL = { escolaPublica: false, baixaRenda: false, raca: '', quilombola: false, deficiencia: false };

export const montarPerfil = (perfil) => ({
    escolaPublica: perfil.escolaPublica,
    baixaRenda: perfil.escolaPublica && perfil.baixaRenda,
    pretoPardo: perfil.escolaPublica && perfil.raca === 'pretoPardo',
    indigena: perfil.escolaPublica && perfil.raca === 'indigena',
    quilombola: perfil.escolaPublica && perfil.quilombola,
    deficiencia: perfil.escolaPublica && perfil.deficiencia,
});

// Campo vazio segue como null para a API dizer qual nota falta.
export const montarNotasSisu = (valores) => {
    const notas = {};
    for (const { chave, nome } of AREAS_SISU) {
        const texto = String(valores[chave] ?? '').trim();
        const nota = parseDecimal(texto);
        if (texto && (nota === null || nota < 0 || nota > 1000)) throw new Error(`Informe uma nota entre 0 e 1.000 em ${nome}.`);
        notas[chave] = nota;
    }
    if (Object.values(notas).every((nota) => nota === null)) throw new Error('Informe as suas notas do Enem.');
    return notas;
};

export const notasDoSimulado = (simulado) => Object.fromEntries(AREAS_SISU.map(({ chave, area }) => {
    const nota = area === 'RED' ? simulado?.notaRedacao : simulado?.areas?.find((item) => item.area === area)?.nota;
    return [chave, nota == null ? '' : String(nota).replace('.', ',')];
}));

const pontos = (valor) => {
    const absoluto = Math.abs(valor);
    return `${absoluto.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${absoluto === 1 ? 'ponto' : 'pontos'}`;
};

export const descreverSituacao = (modalidade, ano) => {
    switch (modalidade.situacao) {
        case 'acima': return { texto: modalidade.diferenca === 0 ? `No corte de ${ano}` : `${pontos(modalidade.diferenca)} acima do corte de ${ano}`, cor: 'success', icone: 'bi-check-circle-fill' };
        case 'perto': return { texto: `Perto: faltam ${pontos(modalidade.diferenca)}`, cor: 'warning', icone: 'bi-dash-circle-fill' };
        case 'abaixo': return { texto: `Faltam ${pontos(modalidade.diferenca)}`, cor: 'danger', icone: 'bi-arrow-down-circle-fill' };
        case 'minima': return { texto: 'Não atinge a nota mínima do curso', cor: 'danger', icone: 'bi-exclamation-circle-fill' };
        case 'sem-nota': return { texto: 'Falta nota para comparar', cor: 'secondary', icone: 'bi-question-circle-fill' };
        default: return { texto: modalidade.vagas > 0 ? 'Sem corte registrado' : 'Sem vagas', cor: 'secondary', icone: 'bi-dash-lg' };
    }
};

export const descreverPesos = (pesos = []) => pesos.map(({ area, peso }) => `${NOMES_AREAS[area] ?? area} ${peso.toLocaleString('pt-BR')}`).join(' · ');

export const TURNOS_SISU = ['Integral', 'Matutino', 'Vespertino', 'Noturno', 'EaD', 'Semipresencial'];
export const UFS = ['AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT', 'PA', 'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO'];
