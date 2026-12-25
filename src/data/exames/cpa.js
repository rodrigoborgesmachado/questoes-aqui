const ANBIMA = 'https://www.anbima.com.br/data/files';
const EDITAL_2018 = `${ANBIMA}/24/D2/5D/96/19FA1610D6264416A8A80AC2/Edital_Exame_Online_CPA10_CPA20_1_.pdf`;
const TRANSICAO = `${ANBIMA}/D8/C3/01/9E/A0783910B07B2739B82BA2A8/Transicao-das-certificacoes-ANBIMA-E-book.pdf`;

const calendario = [
    {
        titulo: 'Transição da CPA-10 e da CPA-20',
        situacao: 'Em andamento',
        datas: [{ label: 'Prazo final para concluir', date: '2026-12-31' }],
        links: [{ label: 'Cartilha da transição', url: TRANSICAO }],
    },
];

const edicoes = [
    {
        titulo: 'CPA',
        situacao: 'Em vigor',
        datas: [{ label: 'Início das provas de 2026', date: '2026-02-19' }],
        resumo: '50 questões · 2h30 de prova · 35 acertos para passar',
        links: [
            { label: 'Edital', url: `${ANBIMA}/98/96/A6/10/9C24C910CF6A83C9F82BA2A8/Edital-dos-Exames-de-Certificacao-Profissional-Anbima.pdf` },
            { label: 'Programa detalhado', url: `${ANBIMA}/6A/52/6F/A1/BED73910B07B2739B82BA2A8/Programa-Detalhado-CPA-ANBIMA.pdf` },
            { label: 'Caderno de questões modelo', url: `${ANBIMA}/DF/86/EE/B6/EB6F8910C03A3F89B82BA2A8/Caderno-de-questoes-CPA.pdf` },
            { label: 'Questões interativas 1', url: `${ANBIMA}/37/D7/9F/EC/1EBE89100C12BE89B82BA2A8/043.02.CPA.001-Questoes-interativas.pdf` },
            { label: 'Questões interativas 2', url: `${ANBIMA}/3F/D7/8C/1D/1EBE89100C12BE89B82BA2A8/043.02.CPA.002-Questoes-interativas.pdf` },
            { label: 'Página oficial', url: 'https://www.anbima.com.br/pt_br/especial/pds-certificacoes-distribuicao.htm' },
        ],
    },
    {
        titulo: 'CPA-20',
        datas: [],
        resumo: 'Tinha 60 questões. Deu lugar às novas certificações em 2026: quem tinha a CPA-20 pode passar para a CPA e, depois, para a C-Pro R.',
        links: [
            { label: 'Edital de 2018', url: EDITAL_2018 },
            { label: 'Cartilha da transição', url: TRANSICAO },
        ],
    },
    {
        titulo: 'CPA-10',
        datas: [],
        resumo: 'Tinha 50 questões. Deu lugar à CPA em 2026: quem tinha a CPA-10 pode passar para a CPA.',
        links: [
            { label: 'Edital de 2018', url: EDITAL_2018 },
            { label: 'Cartilha da transição', url: TRANSICAO },
        ],
    },
];

const cpa = {
    titulo: 'CPA da Anbima: simulados, questões e como é a prova',
    descricao: 'Treine para a CPA com simulados e questões comentadas e veja como é a prova da Anbima, quantos acertos são necessários e o que mudou da CPA-10 e da CPA-20.',
    destaques: [
        ['Prova', '50 questões em 2h30'],
        ['Para passar', '35 acertos (70%)'],
        ['Prazo para fazer', '180 dias após o pagamento'],
        ['Escolaridade', 'Não é exigida'],
    ],
    comoFunciona: [
        ['Para que serve', 'A CPA é a porta de entrada para trabalhar com a distribuição de investimentos: prospecção, orientação e suporte ao investidor. Ela também é pré-requisito para a C-Pro R e a C-Pro I.'],
        ['A prova', 'São 50 questões em 2h30, com casos, múltipla escolha e árvore de diálogo. É feita no computador, em um centro de testes. A calculadora, as fórmulas e o rascunho ficam na própria tela, e não é permitido levar material.'],
        ['O que cai', 'Sistema Financeiro Nacional (20%), produtos do mercado financeiro (40%), relacionamento com o cliente (30%) e inovação e desenvolvimento de mercado (10%).'],
        ['Inscrição e agendamento', 'Não há data única de prova. A inscrição fica aberta todos os dias no ANBIMA Edu, com 7 dias para pagar. Depois da confirmação do pagamento, são 180 dias corridos para agendar e fazer a prova.'],
        ['Resultado', 'O número de acertos aparece na tela ao fim da prova, como resultado provisório. O definitivo sai no ANBIMA Edu em até 5 dias úteis.'],
        ['Como manter a certificação', 'É preciso concluir as microcertificações obrigatórias no ANBIMA Edu e pagar a taxa de atualização até o mês de vencimento. Quem perde o prazo precisa fazer a prova de novo.'],
    ],
    calendario,
    avisoCalendario: 'A transição exige concluir as microcertificações e pagar a atualização anual até o fim de 2026. Confira a sua situação no ANBIMA Edu.',
    edicoes,
    avisoEdicoes: 'A prova da CPA é agendada por cada candidato, e a Anbima não divulga as questões aplicadas. Aqui estão os documentos oficiais da prova atual e das certificações que ela substituiu.',
    duvidas: [
        ['Onde encontro provas anteriores da CPA?', 'Elas não são divulgadas: o edital proíbe reproduzir as questões aplicadas. Para treinar, use o caderno de questões modelo da Anbima e os nossos simulados, que seguem o programa detalhado.'],
        ['Preciso ter faculdade ou idade mínima?', 'Não. A Anbima não exige escolaridade nem idade mínima. Menores de 18 anos precisam enviar um termo de consentimento.'],
        ['Tenho a CPA-10 ou a CPA-20. Preciso fazer a prova?', 'Quem concluir as microcertificações e pagar a atualização anual até o fim de 2026 passa para a CPA sem nova prova. Depois do prazo, a certificação é cancelada.'],
        ['Não passei. Quando posso tentar de novo?', 'Depois que sair o resultado definitivo, com uma nova inscrição e uma nova taxa.'],
        ['Quanto custa a inscrição?', 'A Anbima informa o valor atualizado no ANBIMA Edu.'],
    ],
};

export default cpa;
