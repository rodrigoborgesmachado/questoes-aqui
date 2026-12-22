export const hojeBrasilia = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });

export const proximasEdicoes = (calendario = [], hoje = hojeBrasilia()) => calendario.filter((edicao) => edicao.datas.some((data) => (data.end || data.date) >= hoje));
