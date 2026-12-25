export const hojeBrasilia = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });

export const proximasEdicoes = (calendario = [], hoje = hojeBrasilia()) => calendario.filter((edicao) => edicao.datas.some((data) => (data.end || data.date) >= hoje));

const semRepetir = (links) => links.filter((link, indice) => links.findIndex((outro) => outro.url === link.url) === indice);

export const cardsEdicoes = (conteudo, hoje) => {
    const proximas = proximasEdicoes(conteudo.calendario, hoje);
    const titulos = conteudo.edicoes.map((edicao) => edicao.titulo);
    return [
        ...proximas.filter((proxima) => !titulos.includes(proxima.titulo)),
        ...conteudo.edicoes.map((edicao) => {
            const proxima = proximas.find((item) => item.titulo === edicao.titulo);
            return proxima ? { ...edicao, situacao: proxima.situacao, datas: [...edicao.datas, ...proxima.datas], links: semRepetir([...edicao.links, ...proxima.links]) } : edicao;
        }),
    ];
};

export const linkPrincipal = (link) => /^(Página|Site|Todos os documentos)/.test(link.label);

const icones = [
    [/^Gabarito/, 'bi-check2-square'],
    [/^(Edital|Guia|Manual|Orientações|Programa|Cartilha)/, 'bi-file-earmark-text'],
    [/^Comunicado/, 'bi-megaphone'],
    [/^Calendário/, 'bi-calendar-event'],
    [/^Convocados/, 'bi-people'],
    [/^(Notas de corte|Estatísticas|Candidatos)/, 'bi-bar-chart'],
    [/^(Prova|Caderno|Questões)|fase/, 'bi-journal-text'],
];

export const iconeLink = (link) => icones.find(([padrao]) => padrao.test(link.label))?.[1] || 'bi-box-arrow-up-right';
