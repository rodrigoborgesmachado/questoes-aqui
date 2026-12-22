const ARQUIVOS = 'https://conhecimento.fgv.br/sites/default/files/concursos';
const CALENDARIO_CFC = 'https://cfc.org.br/noticias/exame-de-suficiencia-tera-tres-edicoes-em-2027/';

const calendario = [
    {
        titulo: '3º Exame de Suficiência de 2026',
        situacao: 'Aguardando resultado',
        datas: [{ label: 'Prazo para o resultado', date: '2027-01-27' }],
        links: [{ label: 'Página oficial', url: 'https://conhecimento.fgv.br/exames/cfc/2026.3' }],
    },
    {
        titulo: '1º Exame de Suficiência de 2027',
        situacao: 'Previsão',
        datas: [{ label: 'Prova', date: '2027-03-14' }],
        links: [{ label: 'Calendário do CFC', url: CALENDARIO_CFC }],
    },
    {
        titulo: '2º Exame de Suficiência de 2027',
        situacao: 'Previsão',
        datas: [{ label: 'Prova', date: '2027-07-04' }],
        links: [{ label: 'Calendário do CFC', url: CALENDARIO_CFC }],
    },
    {
        titulo: '3º Exame de Suficiência de 2027',
        situacao: 'Previsão',
        datas: [{ label: 'Prova', date: '2027-10-03' }],
        links: [{ label: 'Calendário do CFC', url: CALENDARIO_CFC }],
    },
];

const edicoes = [
    {
        titulo: '3º Exame de Suficiência de 2026',
        datas: [{ label: 'Prova', date: '2026-12-13' }],
        links: [
            { label: 'Edital', url: `${ARQUIVOS}/cfc-edital-2026.3-05.10.2026.pdf` },
            { label: 'Caderno de prova', url: `${ARQUIVOS}/contador-cns001-tipo-1_0.pdf` },
            { label: 'Gabarito preliminar', url: `${ARQUIVOS}/cfc-20263-gabaritos-para-publicacao.pdf` },
        ],
    },
    {
        titulo: '2º Exame de Suficiência de 2026',
        datas: [{ label: 'Prova', date: '2026-09-27' }],
        links: [
            { label: 'Edital', url: `${ARQUIVOS}/cfc-edital-2026.2-08.07.2026.pdf` },
            { label: 'Caderno de prova', url: `${ARQUIVOS}/contador-cns001-tipo-1.pdf` },
            { label: 'Gabarito definitivo', url: `${ARQUIVOS}/conselho-federal-de-contabilidade-cfc-exame-de-suficiencia-022026.pdf` },
        ],
    },
    {
        titulo: '1º Exame de Suficiência de 2026',
        datas: [{ label: 'Prova', date: '2026-05-24' }],
        links: [
            { label: 'Edital', url: `${ARQUIVOS}/cfc-edital-2026.1-versao-final.pdf` },
            { label: 'Caderno de prova', url: `${ARQUIVOS}/cfc20261t1.pdf` },
            { label: 'Gabarito definitivo', url: `${ARQUIVOS}/gabarito-definitivo_1.pdf` },
        ],
    },
    {
        titulo: '2º Exame de Suficiência de 2025',
        datas: [{ label: 'Prova', date: '2025-09-14' }],
        links: [
            { label: 'Edital', url: `${ARQUIVOS}/cfc-edital-2025.2_final.pdf` },
            { label: 'Caderno de prova', url: `${ARQUIVOS}/cfc20252t01.pdf` },
            { label: 'Gabarito definitivo', url: `${ARQUIVOS}/gabarito-definitivo-cfc-2025.2.pdf` },
        ],
    },
    {
        titulo: '1º Exame de Suficiência de 2025',
        datas: [{ label: 'Prova', date: '2025-04-06' }],
        links: [
            { label: 'Edital', url: `${ARQUIVOS}/cfc-edital-2025.1-final.pdf` },
            { label: 'Caderno de prova', url: `${ARQUIVOS}/cfc20251t01.pdf` },
            { label: 'Gabarito definitivo', url: `${ARQUIVOS}/gabaritodefinitivocfc2025_1_v2_0.pdf` },
        ],
    },
    {
        titulo: '2º Exame de Suficiência de 2024',
        datas: [{ label: 'Prova', date: '2024-11-24' }],
        links: [
            { label: 'Edital', url: `${ARQUIVOS}/cfc-edital-2024.2_final.pdf` },
            { label: 'Caderno de prova', url: `${ARQUIVOS}/cfc20242t01_0.pdf` },
            { label: 'Gabarito definitivo', url: `${ARQUIVOS}/cfc-2024_02-exame-de-suficiencia-gabarito-definitivo.pdf` },
        ],
    },
    {
        titulo: '1º Exame de Suficiência de 2024',
        datas: [{ label: 'Prova', date: '2024-06-30' }],
        links: [
            { label: 'Edital', url: `${ARQUIVOS}/cfc-edital-27032024.pdf` },
            { label: 'Caderno de prova', url: `${ARQUIVOS}/contadorcns001-tipo-1.pdf` },
            { label: 'Gabarito definitivo', url: `${ARQUIVOS}/cfc-gabarito-definitivo.pdf` },
        ],
    },
];

const cfc = {
    titulo: 'Exame do CFC: provas anteriores, datas e nota mínima',
    descricao: 'Resolva as provas do Exame de Suficiência do CFC de 2024 a 2026 e veja como funciona, quantos acertos são necessários para o registro no CRC e as datas de 2027.',
    destaques: [
        ['Prova', '50 questões objetivas'],
        ['Duração', '4 horas'],
        ['Para passar', '25 acertos (50%)'],
        ['Calculadora', 'Permitida, com restrições'],
    ],
    comoFunciona: [
        ['Para que serve', 'A aprovação no Exame de Suficiência é um dos requisitos para obter o registro de contador no Conselho Regional de Contabilidade (CRC). O exame é do CFC, e a FGV aplica a prova.'],
        ['Como é a prova', 'É uma etapa única, com 50 questões de quatro alternativas que valem 1 ponto cada. Quem faz 25 pontos ou mais está aprovado.'],
        ['O que cai', 'O edital lista 13 conteúdos: Língua Portuguesa, Matemática Financeira e Estatística, Direito, Ética Profissional, Teoria da Contabilidade, Princípios e Normas Brasileiras de Contabilidade, Contabilidade Geral, de Custos, Gerencial e do Setor Público, Controladoria, Auditoria e Perícia.'],
    ],
    calendario,
    avisoCalendario: 'As datas de 2027 são a previsão divulgada pelo CFC. Os períodos de inscrição e as regras saem no edital de cada edição.',
    edicoes,
    avisoEdicoes: 'O gabarito do 3º Exame de 2026 ainda é o preliminar e pode mudar depois dos recursos.',
    duvidas: [
        ['Quem pode fazer o Exame de Suficiência?', 'Pelo edital do 3º Exame de 2026, bacharéis em Ciências Contábeis e estudantes matriculados a partir do quinto semestre do curso.'],
        ['Existe nota mínima por disciplina?', 'Não. O edital exige pelo menos 25 pontos no total, sem mínimo por conteúdo.'],
        ['Posso usar calculadora?', 'Sim, desde que ela não armazene texto. O edital traz uma lista de modelos recomendados, e os demais passam por análise no dia da prova.'],
        ['Uma norma nova pode ser cobrada?', 'Pelo edital do 3º Exame de 2026, valem as normas em vigor até 90 dias antes da prova. Mudanças feitas depois desse prazo são desconsideradas.'],
        ['O que acontece com questão anulada?', 'O ponto é dado a todos os participantes, e a prova continua valendo 50 pontos.'],
        ['Quanto custa a inscrição?', 'No 3º Exame de 2026, a taxa foi de R$ 199,00. O valor de 2027 será definido no edital de cada edição.'],
    ],
};

export default cfc;
