const SITE = 'https://www.vestibular.ita.br';

const linksProvas = (ano, { edital = `edital_${ano}.pdf`, portugues = 'redacao', gabarito2 } = {}) => [
    ...(edital ? [{ label: 'Edital', url: `${SITE}/instrucoes/${edital}` }] : []),
    { label: 'Prova da 1ª fase', url: `${SITE}/provas/${ano}_fase1.pdf` },
    { label: 'Gabarito da 1ª fase', url: `${SITE}/provas/gabarito_${ano}.pdf` },
    { label: 'Matemática (2ª fase)', url: `${SITE}/provas/matematica_${ano}_2f.pdf` },
    { label: 'Física (2ª fase)', url: `${SITE}/provas/fisica_${ano}_2f.pdf` },
    { label: 'Química (2ª fase)', url: `${SITE}/provas/quimica_${ano}_2f.pdf` },
    { label: portugues === 'redacao' ? 'Redação (2ª fase)' : 'Português e redação (2ª fase)', url: `${SITE}/provas/${portugues}_${ano}_2f.pdf` },
    ...(gabarito2 ? [{ label: 'Gabarito da 2ª fase', url: `${SITE}/provas/${gabarito2}` }] : []),
    { label: 'Estatísticas', url: `${SITE}/estatisticas.htm#dados${ano}` },
];

const calendario = [
    {
        titulo: 'Vestibular ITA 2027',
        situacao: '3ª fase',
        datas: [{ label: 'Apresentação dos convocados', date: '2027-01-10' }],
        links: [
            { label: 'Orientações para a 3ª fase', url: `${SITE}/orientacoes_3fase/index.htm` },
            { label: 'Convocados', url: `${SITE}/2027_convocados3f.htm` },
        ],
    },
];

const edicoes = [
    {
        titulo: 'Vestibular ITA 2027',
        datas: [{ label: '1ª fase', date: '2026-09-27' }, { label: '2ª fase', date: '2026-10-20', end: '2026-10-23' }],
        resumo: '9.531 inscritos · 200 convocados · Nota de corte: 7,6144',
        links: linksProvas(2027, { portugues: 'portugues', gabarito2: '2027_gabaritos_e_criterios_de_pontuacao.pdf' }),
    },
    {
        titulo: 'Vestibular ITA 2026',
        datas: [{ label: '1ª fase', date: '2025-10-05' }, { label: '2ª fase', date: '2025-10-28', end: '2025-10-31' }],
        resumo: '10.048 inscritos · 180 convocados · Nota de corte: 7,1805',
        links: linksProvas(2026, { edital: 'edital_2026_retificado.pdf', portugues: 'portugues', gabarito2: 'gabarito_2026_2f.pdf' }),
    },
    {
        titulo: 'Vestibular ITA 2025',
        datas: [{ label: '1ª fase', date: '2024-10-13' }, { label: '2ª fase', date: '2024-11-05', end: '2024-11-08' }],
        resumo: '9.781 inscritos · 183 convocados · Nota de corte: 7,2955',
        links: linksProvas(2025, { portugues: 'portugues', gabarito2: 'gabarito_2025_2f.pdf' }),
    },
    {
        titulo: 'Vestibular ITA 2024',
        datas: [{ label: '1ª fase', date: '2023-10-08' }, { label: '2ª fase', date: '2023-11-07', end: '2023-11-08' }],
        resumo: '9.076 inscritos · 150 convocados · Nota de corte: 6,0600 (carreira militar) e 6,1683 (demais vagas)',
        links: linksProvas(2024),
    },
    {
        titulo: 'Vestibular ITA 2023',
        datas: [{ label: '1ª fase', date: '2022-10-16' }, { label: '2ª fase', date: '2022-11-08', end: '2022-11-09' }],
        resumo: '9.364 inscritos · 150 convocados · Nota de corte: 6,6883 (carreira militar) e 6,8150 (demais vagas)',
        links: linksProvas(2023, { edital: null }),
    },
    {
        titulo: 'Vestibular ITA 2022',
        datas: [{ label: '1ª fase', date: '2021-11-02' }, { label: '2ª fase', date: '2021-11-24', end: '2021-11-25' }],
        resumo: '7.988 inscritos · 150 convocados · Nota de corte: 5,8466 (carreira militar) e 5,9233 (demais vagas)',
        links: linksProvas(2022),
    },
    {
        titulo: 'Vestibular ITA 2021',
        datas: [{ label: '1ª fase', date: '2020-11-22' }, { label: '2ª fase', date: '2020-12-08', end: '2020-12-09' }],
        resumo: '9.725 inscritos · 150 convocados · Nota de corte: 6,0000 (carreira militar) e 6,0800 (demais vagas)',
        links: linksProvas(2021),
    },
    {
        titulo: 'Vestibular ITA 2020',
        datas: [{ label: '1ª fase', date: '2019-12-01' }, { label: '2ª fase', date: '2019-12-12', end: '2019-12-13' }],
        resumo: '11.412 inscritos · 120 convocados · Nota de corte: 6,4666 (carreira militar) e 6,4366 (demais vagas)',
        links: linksProvas(2020),
    },
];

const ita = {
    titulo: 'Vestibular do ITA: provas anteriores e nota de corte',
    descricao: 'Resolva as provas da 1ª fase do ITA de 2020 a 2027 e veja como funciona o vestibular, as notas de corte de cada ano, os editais e as provas da 2ª fase.',
    destaques: [
        ['1ª fase', '48 questões objetivas'],
        ['2ª fase', '4 dias de prova'],
        ['Vagas em 2027', '200'],
        ['Nota de corte de 2027', '7,6144'],
    ],
    comoFunciona: [
        ['1ª fase', 'Uma prova de 5 horas, com 12 questões de Matemática, 12 de Física, 12 de Química e 12 de Inglês. É preciso acertar pelo menos 5 em cada matéria e ter média 5,0 ou mais. Inglês só elimina: não entra na média.'],
        ['2ª fase', 'Quatro dias, com 4 horas de prova em cada um: Matemática, Física e Química, com 10 questões dissertativas cada, e Português, com 15 questões objetivas e uma redação.'],
        ['3ª fase', 'Inspeção de saúde dos convocados, em São José dos Campos. Quem concorre pelas cotas para pretos e pardos também passa pela comissão de heteroidentificação.'],
        ['Como a nota é calculada', 'A média geral tem cinco partes iguais, de 20% cada: a 1ª fase, Matemática, Física, Química e Português. Para se classificar, é preciso ter média geral 5,0 ou mais e pelo menos 4,0 em cada matéria da 2ª fase.'],
        ['Vagas', 'São 200 vagas em 2027: 140 de ampla concorrência, 50 para pretos e pardos, 6 para indígenas e 4 para quilombolas.'],
    ],
    calendario,
    avisoCalendario: 'As datas são as do edital de 2027. Confira sempre a página oficial do vestibular.',
    edicoes,
    avisoEdicoes: 'As regras acima são as do edital de 2027 e mudaram ao longo dos anos. As notas de corte são da ampla concorrência, na 1ª chamada (em 2025, em todas as chamadas). Até 2024, havia uma nota para quem optava pela carreira militar e outra para as demais vagas. O edital de 2023 não está mais no site do ITA.',
    duvidas: [
        ['Quem pode fazer o vestibular do ITA?', 'Pelo edital de 2027, brasileiros natos, homens e mulheres, com no máximo 23 anos em 31 de dezembro de 2026, que tenham concluído ou estejam concluindo o ensino médio.'],
        ['Quem ainda está no 1º ou 2º ano pode participar?', 'Sim, como treineiro. A pessoa faz as provas para testar os conhecimentos, mas não concorre às vagas.'],
        ['Quem entra no ITA precisa seguir a carreira militar?', 'Não. Todos os aprovados fazem o Curso de Preparação de Oficiais da Reserva, salvo os isentos previstos no edital. Depois dele, o aluno escolhe se quer concorrer às vagas da carreira militar.'],
        ['Posso usar calculadora?', 'Não. Calculadora e aparelhos eletrônicos são proibidos nas provas.'],
        ['Quais cursos o ITA oferece?', 'Oito engenharias: Aeroespacial, Aeronáutica, Civil-Aeronáutica, de Computação, Eletrônica, Mecânica-Aeronáutica, de Sistemas e de Energia. A especialidade é definida durante os dois primeiros anos.'],
        ['Quanto custa a inscrição?', 'No vestibular de 2027, a taxa foi de R$ 195,00, com possibilidade de pedir isenção.'],
    ],
};

export default ita;
