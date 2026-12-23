export const situacoesAssinante = [
    { valor: 'active', label: 'Ativos' },
    { valor: 'expiring', label: 'Vencendo' },
    { valor: 'expired', label: 'Vencidos' },
];

export const descreverRenovacao = (status) => ({ Active: 'Sim', Pending: 'Pendente' }[status] || 'Não');

export const descreverPlanos = (planos = []) => planos.map(({ nome, quantidade }) => `${nome}: ${quantidade}`).join(' · ');

export const montarOpcoesPlano = (ofertas = [], planos = []) => {
    const opcoes = new Map(ofertas.map(({ Key, Name }) => [Key, Name]));
    planos.forEach(({ chave, nome }) => opcoes.has(chave) || opcoes.set(chave, nome));
    return [...opcoes].map(([chave, nome]) => ({ chave, nome }));
};
