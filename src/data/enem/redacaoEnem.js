const caderno = (ano, dia, numero) => ano >= 2020
    ? `https://download.inep.gov.br/enem/provas_e_gabaritos/${ano}_PV_impresso_D${dia}_CD${numero}.pdf`
    : `https://download.inep.gov.br/educacao_basica/enem/provas/${ano}/${ano}_PV_impresso_D${dia}_CD${numero}.pdf`;

const temas = [
    [2026, 'A valorização do Sistema Único de Saúde (SUS) como direito universal'],
    [2025, 'Perspectivas acerca do envelhecimento na sociedade brasileira'],
    [2024, 'Desafios para a valorização da herança africana no Brasil'],
    [2023, 'Desafios para o enfrentamento da invisibilidade do trabalho de cuidado realizado pela mulher no Brasil'],
    [2022, 'Desafios para a valorização de comunidades e povos tradicionais no Brasil'],
    [2021, 'Invisibilidade e registro civil: garantia de acesso à cidadania no Brasil'],
    [2020, 'O estigma associado às doenças mentais na sociedade brasileira'],
    [2019, 'Democratização do acesso ao cinema no Brasil'],
    [2018, 'Manipulação do comportamento do usuário pelo controle de dados na internet'],
    [2017, 'Desafios para a formação educacional de surdos no Brasil'],
    [2016, 'Caminhos para combater a intolerância religiosa no Brasil'],
    [2015, 'A persistência da violência contra a mulher na sociedade brasileira'],
];

const redacaoEnem = {
    lead: 'A redação do Enem vale até 1000 pontos e é corrigida por cinco competências. Veja como ela funciona, o que zera o texto e quais temas já caíram.',
    source: 'Regras da redação do Enem publicadas pelo Inep na matriz de referência e na cartilha do participante.',
    genre: 'Texto dissertativo-argumentativo',
    facts: [
        { icon: 'calendar-event', title: '1º dia de prova', text: 'A redação é feita no 1º dia, junto com Linguagens e Ciências Humanas. Até 2016, ela ficava no 2º dia.' },
        { icon: 'file-text', title: 'Texto dissertativo-argumentativo', text: 'O tema é único para todos. Você defende um ponto de vista e termina com uma proposta de intervenção.' },
        { icon: 'award', title: '1000 pontos', text: 'São 5 competências de 0 a 200 pontos. A nota final é a média de dois corretores, com um terceiro se eles discordarem muito.' },
        { icon: 'x-octagon', title: 'Nota zero', text: 'Fuga ao tema, outro tipo de texto, até 7 linhas e identificação estão entre os motivos que zeram a redação.' },
    ],
    format: [
        'A proposta traz um tema e textos motivadores. Eles ajudam a entender o tema, mas não podem ser copiados.',
        'A folha tem 30 linhas e o texto definitivo é escrito à tinta preta. O rascunho não é corrigido.',
        'O texto precisa ter tese, argumentação e conclusão com uma proposta de intervenção que respeite os direitos humanos.',
        'Não escreva seu nome, assinatura ou qualquer sinal que identifique você na folha de redação.',
    ],
    zero: [
        'Fugir totalmente ao tema.',
        'Não atender ao tipo dissertativo-argumentativo.',
        'Escrever até 7 linhas, o que é considerado texto insuficiente. As linhas copiadas dos textos motivadores não contam.',
        'Escrever parte do texto deliberadamente desconectada do tema.',
        'Usar impropérios, desenhos ou outras formas propositais de anulação.',
        'Escrever predominantemente em língua estrangeira.',
        'Apresentar nome, assinatura, rubrica ou outra forma de identificação.',
        'Deixar a folha de redação em branco.',
    ],
    criteria: [
        { name: 'Competência 1: domínio da escrita formal da língua portuguesa', points: 200 },
        { name: 'Competência 2: compreensão da proposta e desenvolvimento do tema em texto dissertativo-argumentativo', points: 200 },
        { name: 'Competência 3: seleção, organização e interpretação de informações e argumentos em defesa de um ponto de vista', points: 200 },
        { name: 'Competência 4: mecanismos linguísticos de coesão necessários à argumentação', points: 200 },
        { name: 'Competência 5: proposta de intervenção que respeite os direitos humanos', points: 200 },
    ],
    humanRights: 'Hoje, desrespeitar os direitos humanos não zera mais a redação inteira: a proposta de intervenção que fere os direitos humanos recebe zero na Competência 5.',
    editions: temas.map(([ano, tema]) => ({
        id: `enem-${ano}`,
        title: `Enem ${ano}`,
        period: String(ano),
        url: ano <= 2016 ? caderno(ano, 2, 7) : caderno(ano, 1, 1),
        proposals: [{ situation: 'U', genre: 'Texto dissertativo-argumentativo', theme: tema }],
    })),
};

export default redacaoEnem;
