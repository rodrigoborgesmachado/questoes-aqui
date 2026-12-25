import redacaoEnem from './redacaoEnem.js';

const INEP = 'https://download.inep.gov.br';
const SISU = 'https://acessounico.mec.gov.br/sisu';
const paginaOficial = (ano) => `https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem/provas-e-gabaritos/${ano}`;

const arquivo = (ano, tipo, dia) => `${INEP}/${ano >= 2020 ? 'enem/provas_e_gabaritos' : `educacao_basica/enem/provas/${ano}`}/${ano}_${tipo}_impresso_D${dia}_CD${dia === 1 ? 1 : 7}.pdf`;

const edicao = ([ano, dia1, dia2, edital, gabaritos]) => ({
    titulo: `Enem ${ano}`,
    datas: [{ label: '1º dia', date: dia1 }, { label: '2º dia', date: dia2 }],
    resumo: `Tema da redação: ${redacaoEnem.editions.find((item) => item.period === String(ano)).proposals[0].theme}`,
    links: [
        { label: 'Edital', url: edital.startsWith('https://') ? edital : `${INEP}/educacao_basica/enem/edital/${ano}/${edital}` },
        ...[1, 2].flatMap((dia) => [
            { label: `Prova do ${dia}º dia (azul)`, url: arquivo(ano, 'PV', dia) },
            { label: `Gabarito do ${dia}º dia (azul)`, url: gabaritos ? `${INEP}/educacao_basica/enem/gabaritos/${ano}/${gabaritos[dia - 1]}` : arquivo(ano, 'GB', dia) },
        ]),
        { label: 'Página oficial', url: paginaOficial(ano) },
    ],
});

const edicoes = [
    [2026, '2026-11-08', '2026-11-15', 'https://mecnormas.mec.gov.br/pesquisa/detalhar/11900'],
    [2025, '2025-11-09', '2025-11-16', 'https://www.in.gov.br/web/dou/-/edital-n-52-de-23-de-maio-de-2025-631610576'],
    [2024, '2024-11-03', '2024-11-10', 'https://www.in.gov.br/web/dou/-/edital-n-51-de-10-de-maio-de-2024-559158847'],
    [2023, '2023-11-05', '2023-11-12', 'https://www.in.gov.br/web/dou/-/edital-n-30-de-5-de-maio-de-2023-481632388'],
    [2022, '2022-11-13', '2022-11-20', 'https://www.in.gov.br/en/web/dou/-/edital-n-33-de-28-de-abril-de-2022-396385788'],
    [2021, '2021-11-21', '2021-11-28', 'https://www.in.gov.br/web/dou/-/edital-n-28-de-1-de-junho-de-2021-323746045'],
    [2020, '2021-01-17', '2021-01-24', 'edital_n54_enem_2020_impresso.pdf'],
    [2019, '2019-11-03', '2019-11-10', 'edital_enem_2019.pdf', ['gabarito_1_dia_caderno_1_azul_aplicacao_regular.pdf', 'gabarito_2_dia_caderno_7_azul_aplicacao_regular.pdf']],
    [2018, '2018-11-04', '2018-11-11', 'edital_enem_2018.pdf', ['GAB_ENEM_2018_DIA_1_AZUL.pdf', 'GAB_ENEM_2018_DIA_2_AZUL.pdf']],
    [2017, '2017-11-05', '2017-11-12', 'edital_enem_2017.pdf', ['cad_1_gabarito_azul_5112017.pdf', 'cad_7_gabarito_azul_12112017.pdf']],
    [2016, '2016-11-05', '2016-11-06', 'edital_enem_2016.pdf', ['GAB_ENEM_2016_DIA_1_01_AZUL.pdf', 'GAB_ENEM_2016_DIA_2_07_AZUL.pdf']],
    [2015, '2015-10-24', '2015-10-25', 'edital_enem_2015.pdf', ['CADERNO_1_AZUL_SABADO.pdf', 'CADERNO_7_AZUL_DOMINGO.pdf']],
].map(edicao);

const enem = {
    titulo: 'Enem: edições anteriores e como funciona',
    descricao: 'Datas, editais, cadernos e gabaritos oficiais do Enem de 2015 a 2026, as regras da prova e as respostas para as dúvidas mais comuns.',
    destaques: [
        ['Provas objetivas', '180 questões'],
        ['1º dia', '5h30, com redação'],
        ['2º dia', '5 horas'],
        ['Redação', 'Até 1.000 pontos'],
    ],
    comoFunciona: [
        ['1º dia', 'São 45 questões de Linguagens, 45 de Ciências Humanas e a redação, em 5h30. Em Linguagens, 5 questões são da língua estrangeira escolhida na inscrição: inglês ou espanhol.'],
        ['2º dia', 'São 45 questões de Ciências da Natureza (Química, Física e Biologia) e 45 de Matemática, em 5 horas.'],
        ['Horários', 'Os portões abrem às 12h e fecham às 13h, e a prova começa às 13h30, sempre no horário de Brasília. Ela termina às 19h no 1º dia e às 18h30 no 2º. Só dá para sair em definitivo depois de duas horas de prova, e levar o caderno, só nos 30 minutos finais.'],
        ['Como a nota é calculada', 'Cada área tem uma nota calculada pela Teoria de Resposta ao Item, a TRI, que considera quais questões você acertou, e não só quantas. A redação é avaliada à parte, de 0 a 1.000 pontos.'],
        ['Para que serve', 'Para entrar no ensino superior pelo Sisu e por outros processos que aceitam a nota, para participar de programas de bolsa e de financiamento e para pedir o certificado de conclusão do ensino médio.'],
    ],
    calendario: [
        {
            titulo: 'Enem 2026 e Sisu 2027',
            situacao: 'Em andamento',
            datas: [
                { label: 'Resultado do Enem', date: '2027-01-18' },
                { label: 'Inscrições no Sisu', date: '2027-01-19', end: '2027-01-23' },
                { label: 'Resultado do Sisu', date: '2027-01-29' },
                { label: 'Lista de espera do Sisu', date: '2027-01-29', end: '2027-02-02' },
            ],
            links: [
                { label: 'Página do Participante', url: 'https://enem.inep.gov.br/participante' },
                { label: 'Site do Sisu', url: SISU },
            ],
        },
    ],
    avisoCalendario: 'As datas podem mudar. Confira sempre os sites oficiais do Inep e do Sisu.',
    edicoes,
    avisoEdicoes: 'Os links são do caderno azul da aplicação regular. As outras cores estão na página oficial de cada ano.',
    duvidas: [
        ['Quem ainda não vai concluir o ensino médio pode fazer?', 'Sim, como treineiro: quem tem menos de 18 anos no 1º dia de prova e só termina o ensino médio depois do ano do exame. A nota serve só para autoavaliação e sai 60 dias depois do resultado dos demais.'],
        ['O Enem vale como certificado do ensino médio?', 'Sim, para quem tem 18 anos ou mais no 1º dia de prova e não concluiu o ensino médio. É preciso tirar pelo menos 450 pontos em cada área e 500 na redação.'],
        ['Dá para usar a nota de um Enem anterior no Sisu?', 'Sim. O Sisu 2027 aceita as edições de 2024, 2025 e 2026 e usa a que der a melhor média em cada curso escolhido. É preciso ter nota maior que zero na redação, e a nota de treineiro não vale.'],
        ['Que caneta posso usar?', 'Esferográfica de tinta preta, feita em material transparente. Lápis, borracha e régua não podem ser usados.'],
        ['Quanto custa a inscrição?', 'Em 2026, a taxa foi de R$ 85,00. Concluintes do ensino médio na rede pública não pagaram, e outros participantes puderam pedir isenção.'],
    ],
};

export default enem;
