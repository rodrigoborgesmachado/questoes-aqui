const CALENDARIO_OAB = 'https://www.oab.org.br/noticia/64207/oab-comunica-atualizacao-dos-cronogramas-do-47-e-48-exames-de-ordem';

const calendario = [
    {
        titulo: '48º Exame de Ordem',
        situacao: 'Inscrições encerradas',
        datas: [
            { label: '1ª fase', date: '2027-01-10' },
            { label: '2ª fase', date: '2027-02-28' },
            { label: 'Resultado final', date: '2027-04-07' },
        ],
        links: [
            { label: 'Edital', url: 'https://oab.fgv.br/arq/651/579325_48%20eou.%20edital%20de%20abertura.%2021.09.2026.%20atualizado..pdf' },
            { label: 'Página oficial', url: 'https://oab.fgv.br/home.aspx?key=651' },
        ],
    },
    {
        titulo: '49º Exame de Ordem',
        situacao: 'Previsão',
        datas: [
            { label: 'Edital', date: '2027-01-22' },
            { label: 'Inscrições', date: '2027-01-29', end: '2027-02-05' },
            { label: '1ª fase', date: '2027-05-09' },
            { label: '2ª fase', date: '2027-07-04' },
        ],
        links: [{ label: 'Calendário da OAB', url: CALENDARIO_OAB }],
    },
    {
        titulo: '50º Exame de Ordem',
        situacao: 'Previsão',
        datas: [
            { label: 'Edital', date: '2027-05-31' },
            { label: 'Inscrições', date: '2027-06-07', end: '2027-06-14' },
            { label: '1ª fase', date: '2027-09-12' },
            { label: '2ª fase', date: '2027-10-31' },
        ],
        links: [{ label: 'Calendário da OAB', url: CALENDARIO_OAB }],
    },
];

const edicoes = [
    {
        titulo: '47º Exame de Ordem Unificado',
        datas: [{ label: '1ª fase', date: '2026-09-06' }, { label: '2ª fase', date: '2026-10-18' }],
        links: [
            { label: 'Edital', url: 'https://oab.fgv.br/arq/650/580490_47%c2%ba%20eou.%20edital%20de%20abertura.%20ponto%20para%20publicar.%20(2).pdf' },
            { label: 'Caderno da 1ª fase', url: 'https://oab.fgv.br/arq/650/566837_ADVOGADO%20OAB(CNS01)%20Tipo%201.pdf' },
            { label: 'Gabarito definitivo', url: 'https://oab.fgv.br/arq/650/480420_gabarito%20definitivo%20(1).pdf' },
            { label: 'Comunicado de anulação', url: 'https://oab.fgv.br/arq/650/90523_47%20eou.%20anulacao.%20po.%20questao%2047.%20tipo1.%20(2).pdf' },
        ],
    },
    {
        titulo: '46º Exame de Ordem Unificado',
        datas: [{ label: '1ª fase', date: '2026-05-03' }, { label: '2ª fase', date: '2026-06-21' }],
        links: [
            { label: 'Edital', url: 'https://oab.fgv.br/arq/649/604111_46%20eou.%20edital%20de%20abertura..pdf' },
            { label: 'Caderno da 1ª fase', url: 'https://oab.fgv.br/arq/649/561671_ADVOGADO%20OAB(CNS01)%20Tipo%201.pdf' },
            { label: 'Gabarito definitivo', url: 'https://oab.fgv.br/arq/649/103500_oab261_gabarito_definitivo.pdf' },
        ],
    },
    {
        titulo: '45º Exame de Ordem Unificado',
        datas: [{ label: '1ª fase', date: '2025-12-21' }, { label: '2ª fase', date: '2026-02-22' }],
        links: [
            { label: 'Edital', url: 'https://oab.fgv.br/arq/648/604589_45%20eou.%20edital%20de%20abertura.%20arquivo%20limpo.%20atualizado..pdf' },
            { label: 'Caderno da 1ª fase', url: 'https://oab.fgv.br/arq/648/405589_ADVOGADO%20OAB(CNS01)%20Tipo%201.pdf' },
            { label: 'Gabarito definitivo', url: 'https://oab.fgv.br/arq/648/85707_OAB45%20Gabaritos%20para%20publica%c3%a7%c3%a3o%20-%20v3.pdf' },
        ],
    },
    {
        titulo: '44º Exame de Ordem Unificado',
        datas: [{ label: '1ª fase', date: '2025-08-17' }, { label: '2ª fase', date: '2025-10-19' }],
        links: [
            { label: 'Edital', url: 'https://oab.fgv.br/arq/647/541777_44%20eou.%20edital%20de%20abertura.%20publicacao%20dia%2030.04.25.%20(1).pdf' },
            { label: 'Caderno da 1ª fase', url: 'https://oab.fgv.br/arq/647/519680_ADVOGADO%20OAB(CNS01)%20Tipo%201%20(2).pdf' },
            { label: 'Gabarito definitivo', url: 'https://oab.fgv.br/arq/647/158882_OAB44%20Gabaritos%20para%20publica%c3%a7%c3%a3o%20-%20definitivo.pdf' },
        ],
    },
    {
        titulo: '43º Exame de Ordem Unificado',
        datas: [{ label: '1ª fase', date: '2025-04-27' }, { label: '2ª fase', date: '2025-06-15' }],
        links: [
            { label: 'Edital', url: 'https://oab.fgv.br/arq/646/538132_43%20eou.%20edital%20de%20abertura.%20.pdf' },
            { label: 'Caderno da 1ª fase', url: 'https://oab.fgv.br/arq/646/838452_ADVOGADO%20OAB(CNS01)%20Tipo%201.pdf' },
            { label: 'Gabarito definitivo', url: 'https://oab.fgv.br/arq/646/194143_oab251_gabarito_definitivo_ms.pdf' },
            { label: 'Comunicado de anulação', url: 'https://oab.fgv.br/arq/646/9785_2025.1%20(43%20eou)%20anulacao.%20po.%2043%20eou.%20questao%2001..pdf' },
        ],
    },
    {
        titulo: '42º Exame de Ordem Unificado',
        datas: [{ label: '1ª fase', date: '2024-12-01' }, { label: '2ª fase', date: '2025-02-16' }],
        links: [
            { label: 'Edital', url: 'https://oab.fgv.br/arq/645/585711_42%c2%ba%20EOU%20-%20Edital%20de%20Abertura.%20revisado%20fgv%20e%20cfoab.%2009.09.24.pdf' },
            { label: 'Caderno da 1ª fase', url: 'https://oab.fgv.br/arq/645/402439_OAB%2042%20-%20ADVOGADO%20OAB(CNS01)%20Tipo%201.pdf' },
            { label: 'Gabarito definitivo', url: 'https://oab.fgv.br/arq/645/273585_OAB42%20Gabaritos%20para%20publica%c3%a7%c3%a3o%20-%20V20241203%20(003).pdf' },
        ],
    },
    {
        titulo: '41º Exame de Ordem Unificado',
        datas: [{ label: '1ª fase', date: '2024-07-28' }, { label: '2ª fase', date: '2024-09-22' }],
        links: [
            { label: 'Edital', url: 'https://oab.fgv.br/arq/644/538830_41%c2%ba%20EOU%20-%20Edital%20de%20Abertura..pdf' },
            { label: 'Caderno da 1ª fase', url: 'https://oab.fgv.br/arq/644/552356_ADVOGADO%20OAB(CNS01)%20Tipo%201%20(1).pdf' },
            { label: 'Gabarito definitivo', url: 'https://oab.fgv.br/arq/644/84844_oab242_gabarito_definitivo.pdf' },
        ],
    },
    {
        titulo: '40º Exame de Ordem Unificado',
        datas: [{ label: '1ª fase', date: '2024-03-24' }, { label: '2ª fase', date: '2024-05-19' }],
        links: [
            { label: 'Edital', url: 'https://oab.fgv.br/arq/643/570349_2024.1%20(40%c2%ba%20EOU).%20Edital%20de%20Abertura.%20Alterado%20em%2018%20de%20janeiro%20de%202024%20(2).pdf' },
            { label: 'Caderno da 1ª fase', url: 'https://oab.fgv.br/arq/643/341069_ADVOGADO%20OAB(CNS01)%20Tipo%201.pdf' },
            { label: 'Gabarito definitivo', url: 'https://oab.fgv.br/arq/643/244619_oab241_gabarito_definitivo%20(002)%20(1).pdf' },
            { label: 'Comunicado de anulação 1', url: 'https://oab.fgv.br/arq/643/30353_2024.1%20(40%c2%ba%20EOU)%20-%20anulacao.%20prova%20objetiva.%2040%20eou.%20questao%205.%20(1).pdf' },
            { label: 'Comunicado de anulação 2', url: 'https://oab.fgv.br/arq/643/18715_2024.1%20(40%c2%ba%20EOU)%20-%20anulacao.%20prova%20objetiva.%2040%20eou.%20questao%2046.%20tipo1.pdf' },
        ],
    },
    {
        titulo: '39º Exame de Ordem Unificado',
        datas: [{ label: '1ª fase', date: '2023-11-19' }, { label: '2ª fase', date: '2024-01-21' }],
        links: [
            { label: 'Edital', url: 'https://oab.fgv.br/arq/642/505717_2023.3%20(39%c2%ba%20EOU)%20-%20Atualizado%20em%2028.12.23.pdf' },
            { label: 'Caderno da 1ª fase', url: 'https://oab.fgv.br/arq/642/1108259_ADVOGADO%20OAB(CNS01)%20Tipo%201.pdf' },
            { label: 'Gabarito definitivo', url: 'https://oab.fgv.br/arq/642/86039_OABXXXIX%20definitivo%20v20231205.pdf' },
            { label: 'Comunicado de anulação', url: 'https://oab.fgv.br/arq/642/30547_2023.3%20(39%c2%ba%20EOU)%20-%20Comunicado%20de%20anula%c3%a7%c3%a3o%20de%20mais%20uma%20quest%c3%a3o%20-%20prova%20objetiva.%2039%20eou..pdf' },
        ],
    },
    {
        titulo: '38º Exame de Ordem Unificado',
        datas: [{ label: '1ª fase', date: '2023-07-09' }, { label: '2ª fase', date: '2023-09-10' }],
        links: [
            { label: 'Edital', url: 'https://oab.fgv.br/arq/641/491413_2023.2%20(38%c2%ba%20EOU)%20(1).pdf' },
            { label: 'Caderno da 1ª fase', url: 'https://oab.fgv.br/arq/641/1180933_OABXXXVIII%20-%20Prova%20Tipo%201.pdf' },
            { label: 'Gabarito definitivo', url: 'https://oab.fgv.br/arq/641/77411_GABARITOS%20DEFINITIVOS_XXXVIII_EXAME_DE_ORDEM_20230724.pdf' },
            { label: 'Comunicado de anulação', url: 'https://oab.fgv.br/arq/641/115172_2023.2%20(38%c2%ba%20EOU)%20-%20Comunicado%20-%20Anula%c3%a7%c3%a3o%20-%20Prova%20Objetiva.pdf' },
        ],
    },
    {
        titulo: '37º Exame de Ordem Unificado',
        datas: [{ label: '1ª fase', date: '2023-02-26' }, { label: '2ª fase', date: '2023-04-30' }],
        links: [
            { label: 'Edital', url: 'https://oab.fgv.br/arq/640/504517_2023.1%20(37%c2%ba%20EOU).pdf' },
            { label: 'Caderno da 1ª fase', url: 'https://oab.fgv.br/arq/640/641232_Advogado(EOU)%20Tipo%201.pdf' },
            { label: 'Gabarito definitivo', url: 'https://oab.fgv.br/arq/640/82353_GABARITOS%20DEFINITIVOS_XXXVII_EXAME_DE_ORDEM.pdf' },
            { label: 'Comunicado de anulação', url: 'https://oab.fgv.br/arq/640/113324_2023.1%20(37%c2%ba%20EOU)%20-%20Comunicado%20-%20Anula%c3%a7%c3%a3o%20-%20Prova%20Objetiva.pdf' },
        ],
    },
    {
        titulo: '36º Exame de Ordem Unificado',
        datas: [{ label: '1ª fase', date: '2022-10-23' }, { label: '2ª fase', date: '2022-12-11' }],
        links: [
            { label: 'Edital', url: 'https://oab.fgv.br/arq/639/578829_2022.3%20(36%c2%ba%20EOU)%20(1).pdf' },
            { label: 'Caderno da 1ª fase', url: 'https://oab.fgv.br/arq/639/527735_Advogado(EOU)%20Tipo%201.pdf' },
            { label: 'Gabarito definitivo', url: 'https://oab.fgv.br/arq/639/243215_GABARITOS%20DEFINITIVOS_XXXVI_EXAME_DE_ORDEM.pdf' },
            { label: 'Comunicado de anulação', url: 'https://oab.fgv.br/arq/639/112064_2022.3%20(36%c2%ba%20EOU)%20-%20Comunicado%20-%20Anula%c3%a7%c3%a3o%20-%20Prova%20Objetiva.pdf' },
        ],
    },
    {
        titulo: '35º Exame de Ordem Unificado',
        datas: [{ label: '1ª fase', date: '2022-07-03' }, { label: '2ª fase', date: '2022-08-28' }],
        links: [
            { label: 'Edital', url: 'https://oab.fgv.br/arq/638/548538_2022.2%20(35%c2%ba%20EOU)%20-%20Atualizado%2020.06.22.pdf' },
            { label: 'Caderno da 1ª fase', url: 'https://oab.fgv.br/arq/638/686848_OAB222%20Advogado%20(EOU)%20Tipo%201.pdf' },
            { label: 'Gabarito definitivo', url: 'https://oab.fgv.br/arq/638/474880_GABARITOS%20DEFINITIVOS_XXXV_EXAME_DE_ORDEM.pdf' },
            { label: 'Comunicado de anulação', url: 'https://oab.fgv.br/arq/638/112334_2022.2%20(35%c2%ba%20EOU)%20-%20Comunicado%20-%20Anula%c3%a7%c3%a3o%20-%20Prova%20Objetiva.pdf' },
        ],
    },
];

const oab = {
    titulo: 'OAB: provas anteriores, datas e nota para passar',
    descricao: 'Resolva as provas da 1ª fase da OAB, do 35º ao 47º Exame, e veja como funciona o Exame de Ordem, quantos acertos são necessários e as datas de 2027.',
    destaques: [
        ['1ª fase', '80 questões em 5 horas'],
        ['Para passar na 1ª fase', '40 acertos (50%)'],
        ['2ª fase', 'Peça e 4 questões'],
        ['Para passar na 2ª fase', 'Nota 6,00 de 10,00'],
    ],
    comoFunciona: [
        ['Para que serve', 'A aprovação no Exame de Ordem é uma das exigências para se inscrever na OAB e advogar. O exame é do Conselho Federal da OAB, e a FGV aplica as provas.'],
        ['1ª fase: prova objetiva', 'Cada uma das 80 questões tem quatro alternativas e vale 1 ponto. Não há consulta à legislação. Quem soma 40 pontos ou mais segue para a etapa seguinte.'],
        ['2ª fase: prova prático-profissional', 'O candidato escreve uma peça, que vale 5,00 pontos, e responde a quatro questões de 1,25 ponto na área do Direito que escolheu ao se inscrever.'],
    ],
    calendario,
    avisoCalendario: 'As datas do 49º e do 50º Exame são a previsão divulgada pela OAB e só valem depois da publicação de cada edital.',
    edicoes,
    duvidas: [
        ['Quem pode fazer o exame da OAB?', 'Bacharéis em Direito e estudantes matriculados nos dois últimos semestres ou no último ano do curso. O edital de cada edição informa até quando essa condição precisa ser cumprida.'],
        ['Preciso acertar um mínimo em cada disciplina?', 'Não. Na 1ª fase, só conta o total de acertos, então uma disciplina pode compensar a outra.'],
        ['Fui reprovado na 2ª fase. Preciso refazer a 1ª?', 'Na edição seguinte, não: dá para reaproveitar a aprovação na 1ª fase uma vez e fazer só a 2ª, com nova inscrição e nova taxa. As regras saem no edital complementar.'],
        ['Como fica a nota quando uma questão é anulada?', 'Todos os candidatos recebem o ponto da questão. Quem já tinha pontuado nela não ganha outro.'],
    ],
    aprova: { texto: 'Vai fazer a OAB? No Aprova OAB há resolução comentada, simulado com o tempo da prova e treino da 2ª fase de Direito do Trabalho.', label: 'Conhecer o Aprova OAB', url: 'https://aprova-oab.sunsalesystem.com.br/?utm_source=questoesaqui&utm_medium=provas' },
};

export default oab;
