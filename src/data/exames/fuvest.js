const SITE = 'https://www.fuvest.br';

const linksProvas = (ano, { edital, rotuloEdital = 'Edital', prova, gabarito, dia1, dia2, corte, relacao, pagina = `acervo-vestibular-${ano}/` }) => [
    { label: rotuloEdital, arquivo: edital },
    { label: 'Prova da 1ª fase', arquivo: prova },
    { label: 'Gabarito da 1ª fase', arquivo: gabarito },
    { label: '2ª fase (1º dia)', arquivo: dia1 },
    { label: '2ª fase (2º dia)', arquivo: dia2 },
    { label: 'Notas de corte', arquivo: corte },
    { label: 'Candidatos por vaga', arquivo: relacao },
].map(({ label, arquivo }) => ({ label, url: `${SITE}/wp-content/uploads/${arquivo}.pdf` })).concat({ label: 'Todos os documentos', url: `${SITE}/${pagina}` });

const calendario = [
    {
        titulo: 'Vestibular Fuvest 2027',
        situacao: 'Resultados',
        datas: [
            { label: '1ª chamada', date: '2027-01-26' },
            { label: '2ª chamada', date: '2027-02-05' },
            { label: '3ª chamada', date: '2027-02-18' },
            { label: 'Interesse na lista de espera', date: '2027-03-01', end: '2027-03-02' },
            { label: 'Chamadas da lista de espera', date: '2027-03-08', end: '2027-03-22' },
        ],
        links: [
            { label: 'Guia de Jornada', url: `${SITE}/wp-content/uploads/fuvest2027-guia-jornada.pdf` },
            { label: 'Página do vestibular', url: `${SITE}/vestibular-da-usp/` },
        ],
    },
];

const edicoes = [
    {
        titulo: 'Vestibular Fuvest 2027',
        datas: [{ label: '1ª fase', date: '2026-11-01' }, { label: '2ª fase', date: '2026-12-06', end: '2026-12-07' }],
        resumo: '106.168 inscritos · 8.147 vagas · Corte de Medicina: 68 de 80',
        links: linksProvas(2027, {
            edital: 'fuvest2027-resolucao-DOE',
            prova: 'fuvest2027-fase1-prova-V1',
            gabarito: 'fuvest2027-fase1-gabarito-retificado',
            dia1: 'fuvest2027-fase2-dia1-enunciados-e-abordagens-esperadas',
            dia2: 'fuvest2027-fase2-dia2-enunciados-e-abordagens-esperadas',
            corte: 'fuvest2027-notas-de-corte',
            relacao: 'fuvest2027-relacao-candidato-vagas',
            pagina: 'vestibular-da-usp/',
        }),
    },
    {
        titulo: 'Vestibular Fuvest 2026',
        datas: [{ label: '1ª fase', date: '2025-11-23' }, { label: '2ª fase', date: '2025-12-14', end: '2025-12-15' }],
        resumo: '111.480 inscritos · 8.147 vagas · Corte de Medicina: 80 de 90',
        links: linksProvas(2026, {
            edital: 'fuvest2026_resolucao',
            prova: 'fuvest2026-fase1-prova-V1',
            gabarito: 'fuvest2026-fase1-gabarito',
            dia1: 'fuvest2026-fase2-dia1-prova',
            dia2: 'fuvest2026-fase2-dia2-prova',
            corte: 'fuvest2026_notas_de_corte',
            relacao: 'fuvest2026_relacao_candidato_vaga',
        }),
    },
    {
        titulo: 'Vestibular Fuvest 2025',
        datas: [{ label: '1ª fase', date: '2024-11-17' }, { label: '2ª fase', date: '2024-12-15', end: '2024-12-16' }],
        resumo: '107.330 inscritos · 8.147 vagas · Corte de Medicina: 79 de 90',
        links: linksProvas(2025, {
            edital: 'fuvest2025_resolucao',
            prova: 'fuvest2025_primeira_fase_prova_V1',
            gabarito: 'fuvest2025_gabarito_primeira_fase',
            dia1: 'fuvest2025_prova_2fase_dia1',
            dia2: 'fuvest2025_prova_2fase_dia2',
            corte: 'fuvest_2025_notas_de_corte',
            relacao: 'FUVEST_vestibular_2025_inscricoes_vagas',
        }),
    },
    {
        titulo: 'Vestibular Fuvest 2024',
        datas: [{ label: '1ª fase', date: '2023-11-19' }, { label: '2ª fase', date: '2023-12-17', end: '2023-12-18' }],
        resumo: '110.399 inscritos · 8.147 vagas · Corte de Medicina (São Paulo): 79 de 90',
        links: linksProvas(2024, {
            edital: 'fuvest2024_resolucao_DOE_2023-08-09',
            prova: 'fuvest2024_primeira_fase_prova_V',
            gabarito: 'fuvest2024_gabarito_primeira_fase_retificado_2023-11-24',
            dia1: 'fuvest2024_segunda_fase_prova_1dia',
            dia2: 'fuvest2024_segunda_fase_prova_2dia',
            corte: 'fuvest_2024_notas_de_corte',
            relacao: 'fuvest_2024_candidato_vaga',
        }),
    },
    {
        titulo: 'Vestibular Fuvest 2023',
        datas: [{ label: '1ª fase', date: '2022-12-04' }, { label: '2ª fase', date: '2023-01-08', end: '2023-01-09' }],
        resumo: '114.432 inscritos · 8.230 vagas · Corte de Medicina (São Paulo): 81 de 90',
        links: linksProvas(2023, {
            edital: 'fuvest2023_manual_candidato_retificado_29092022',
            rotuloEdital: 'Manual do candidato',
            prova: 'fuvest2023_primeira_fase_prova_V',
            gabarito: 'fuvest2023_gabarito_primeira_fase',
            dia1: 'fuvest_2023_segunda_fase_dia_1',
            dia2: 'fuvest_2023_segunda_fase_dia_2',
            corte: 'fuvest2023_notas_de_corte',
            relacao: 'fuvest_2023_candidato_vaga',
        }),
    },
    {
        titulo: 'Vestibular Fuvest 2022',
        datas: [{ label: '1ª fase', date: '2021-12-12' }, { label: '2ª fase', date: '2022-01-16', end: '2022-01-17' }],
        resumo: '110.383 inscritos · 8.211 vagas · Corte de Medicina (São Paulo): 80 de 90',
        links: linksProvas(2022, {
            edital: 'fuvest2022_manual_20210804',
            rotuloEdital: 'Manual do candidato',
            prova: 'fuvest_2022_primeira_fase_tipo_V',
            gabarito: 'fuvest_2022_primeira_fase_gabarito_retificado',
            dia1: 'fuvest_2022_segunda_fase_dia_1',
            dia2: 'fuvest_2022_segunda_fase_dia_2',
            corte: 'fuvest_2022_notas_de_corte',
            relacao: 'fuvest_2022_candidato_vaga',
        }),
    },
    {
        titulo: 'Vestibular Fuvest 2021',
        datas: [{ label: '1ª fase', date: '2021-01-10' }, { label: '2ª fase', date: '2021-02-21', end: '2021-02-22' }],
        resumo: '130.766 inscritos · 8.242 vagas · Corte de Medicina (São Paulo): 83 de 90',
        links: linksProvas(2021, {
            edital: 'manual_fuvest_2021_versao_1_83_2021_03_23',
            rotuloEdital: 'Manual do candidato',
            prova: 'fuvest_2021_primeira_fase',
            gabarito: 'fuvest_2021_primeira_fase_gabarito_v2',
            dia1: 'fuv2021_2fase_dia_1',
            dia2: 'fuv2021_2fase_dia_2',
            corte: 'fuvest_2021_notas_primeira_fase',
            relacao: 'fuvest2021_relacao_candidato_vaga',
        }),
    },
    {
        titulo: 'Vestibular Fuvest 2020',
        datas: [{ label: '1ª fase', date: '2019-11-24' }, { label: '2ª fase', date: '2020-01-05', end: '2020-01-06' }],
        resumo: '129.148 inscritos · 8.317 vagas · Corte de Medicina (São Paulo): 78 de 90',
        links: linksProvas(2020, {
            edital: 'FUVEST2020_ManualdoCandidato',
            rotuloEdital: 'Manual do candidato',
            prova: 'fuvest_2020_primeira_fase_prova_V',
            gabarito: 'fuvest_2020_primeira_fase_gabaritos',
            dia1: 'fuv2020_2fase_dia_1',
            dia2: 'fuv2020_2fase_dia_2',
            corte: 'fuvest_2020_nota_de_corte',
            relacao: 'inscritos_2020',
        }),
    },
];

const fuvest = {
    titulo: 'Fuvest: provas anteriores e nota de corte',
    descricao: 'Resolva as provas da 1ª fase da Fuvest de 2020 a 2027 e veja como funciona o vestibular da USP, as obras obrigatórias, as notas de corte e as provas da 2ª fase.',
    destaques: [
        ['1ª fase', '80 questões objetivas'],
        ['2ª fase', '2 dias de prova'],
        ['Vagas em 2027', '8.147'],
        ['Corte de Medicina em 2027', '68 de 80'],
    ],
    comoFunciona: [
        ['1ª fase', 'Uma prova de até 5 horas, com 80 questões de múltipla escolha e 5 alternativas cada. Caem Arte, Biologia, Educação Física, Filosofia, Física, Geografia, História, Inglês, Matemática, Português, Química e Sociologia, com algumas questões interdisciplinares. Quem acerta menos de 24 questões (30%) é eliminado.'],
        ['Quem passa para a 2ª fase', 'Os mais bem classificados de cada carreira e modalidade, em número igual a 4 vezes o de vagas. A nota de corte é a do último convocado.'],
        ['2ª fase', 'Dois dias, com até 4 horas de prova em cada um. No 1º dia, 10 questões discursivas de Português e uma redação. No 2º dia, 12 questões discursivas de 2 a 4 disciplinas, conforme a carreira. Artes Cênicas, Artes Visuais e Música têm ainda uma prova de competências específicas.'],
        ['Como a nota é calculada', 'A nota final é a média de três notas de 0 a 100: a 1ª fase, o 1º dia e o 2º dia da 2ª fase. Depois, ela é convertida para uma escala de 1.000 pontos. Nas carreiras com prova de competências específicas, essa prova tem peso 2. Zerar a redação, as questões de Português ou a prova do 2º dia elimina.'],
        ['Vagas', 'São 8.147 vagas em 2027: 4.888 de ampla concorrência, 2.054 para quem fez todo o ensino médio em escola pública e 1.205 para pretos, pardos e indígenas que também fizeram todo o ensino médio em escola pública.'],
        ['Obras obrigatórias de 2027', 'Opúsculo Humanitário (Nísia Floresta), Nebulosas (Narcisa Amália), Memórias de Martha (Julia Lopes de Almeida), Caminho de Pedras (Rachel de Queiroz), A Paixão Segundo G.H. (Clarice Lispector), Geografia (Sophia de Mello Breyner Andresen), Balada de Amor ao Vento (Paulina Chiziane), Canção para Ninar Menino Grande (Conceição Evaristo) e A Visão das Plantas (Djaimilia Pereira de Almeida).'],
        ['Obras obrigatórias de 2028', 'Duas obras mudam em relação a 2027: Conselhos à Minha Filha, de Nísia Floresta, entra no lugar de Opúsculo Humanitário, e João Miguel, de Rachel de Queiroz, entra no lugar de Caminho de Pedras. As outras sete continuam.'],
        ['O que muda na 2ª fase de 2028', 'O 1º dia passa a ter 8 questões de Linguagens (Português, Inglês, Arte e Educação Física) e a redação. O 2º dia passa a ter 10 questões, e os tipos de prova caem de 22 para 6, conforme a carreira.'],
    ],
    calendario,
    avisoCalendario: 'As datas são as do Guia de Jornada de 2027 e podem mudar. Confira sempre a página oficial da Fuvest.',
    edicoes,
    avisoEdicoes: 'As regras acima são as do edital de 2027. Até 2026, a 1ª fase tinha 90 questões. O total de inscritos inclui os treineiros, e o de vagas não. As notas de corte são da 1ª fase, na ampla concorrência: até 2024, Medicina tinha uma nota para cada cidade, e aqui aparece a de São Paulo; desde 2025, há uma só para São Paulo, Ribeirão Preto e Bauru. As provas são de uma das versões do caderno.',
    duvidas: [
        ['Quem pode fazer a Fuvest?', 'Quem já concluiu o ensino médio ou vai concluir até a pré-matrícula.'],
        ['Quem ainda está no 1º ou 2º ano pode participar?', 'Sim, como treineiro, em uma destas três opções: Humanas, Biológicas ou Exatas. A pessoa faz as provas para testar os conhecimentos, mas não concorre às vagas.'],
        ['Quantos cursos posso escolher?', 'Uma única carreira e, dentro dela, até 4 cursos em ordem de preferência. Nas carreiras de Música, só 1 curso.'],
        ['Dá para entrar na USP com a nota do Enem?', 'Sim, pelo Enem-USP, que tem inscrição separada. Em 2027, são 1.500 vagas para quem fez o Enem de 2026, com inscrições de 8 de dezembro de 2026 a 8 de janeiro de 2027.'],
        ['Posso usar calculadora ou relógio?', 'Não. Calculadora, celular, outros aparelhos eletrônicos e relógio de qualquer tipo são proibidos. Régua transparente é permitida.'],
        ['Quanto custa a inscrição?', 'No vestibular de 2027, a taxa foi de R$ 228,00, com possibilidade de pedir isenção ou redução.'],
    ],
};

export default fuvest;
