export const TAMANHO_LOTE = 10;

export const campanhaInicial = {
    cupom: 'NATAL50',
    assunto: 'Seu presente de Natal: 50% de desconto no Premium',
    mensagem: [
        'Preparamos um presente para os seus estudos: 50% de desconto na primeira cobrança do Questões Aqui Premium, em qualquer plano.',
        'Com o Premium você simula o Enem completo e treina redação com correção por IA.',
        'São 50 cupons no total. As renovações seguem o valor normal do plano.',
    ].join('\n\n'),
    validade: '2026-12-31',
};

const statusEnvio = {
    enviado: { label: 'Enviado', badge: 'text-bg-success' },
    enviando: { label: 'Não confirmado', badge: 'text-bg-warning' },
    repetido: { label: 'Já recebeu', badge: 'text-bg-success' },
    premium: { label: 'Já é Premium', badge: 'text-bg-info' },
    indisponivel: { label: 'Indisponível', badge: 'text-bg-secondary' },
    limite: { label: 'Limite do dia', badge: 'text-bg-warning' },
    erro: { label: 'Erro', badge: 'text-bg-danger' },
};

export const getStatusEnvio = (status) => statusEnvio[status] ?? { label: 'Não enviado', badge: 'text-bg-secondary' };

export const podeReceber = (item) => !item.status || item.status === 'erro' || item.status === 'limite';

export const montarCampanha = ({ cupom, assunto, mensagem, validade }) => ({
    cupom: cupom.trim().toUpperCase(),
    assunto: assunto.trim(),
    mensagem: mensagem.trim(),
    validade: validade || null,
});

export const filtrarDestinatarios = (items, { busca = '', inicio = '', fim = '', validado = '', pendentes = false } = {}) => {
    const termo = busca.trim().toLowerCase();
    return items.filter((item) => {
        const data = (item.created || '').slice(0, 10);
        return (!termo || `${item.nome} ${item.email}`.toLowerCase().includes(termo))
            && (!inicio || data >= inicio)
            && (!fim || data <= fim)
            && (!validado || item.validado === (validado === 'sim'))
            && (!pendentes || podeReceber(item));
    });
};

export const dividirEmLotes = (codigos, tamanho = TAMANHO_LOTE) => Array.from(
    { length: Math.ceil(codigos.length / tamanho) },
    (_, indice) => codigos.slice(indice * tamanho, (indice + 1) * tamanho),
);

export const aplicarResultados = (items, resultados) => {
    const porCodigo = new Map(resultados.map((resultado) => [resultado.codigo, resultado.status]));
    return items.map((item) => (porCodigo.has(item.codigo) ? { ...item, status: porCodigo.get(item.codigo) } : item));
};

export const resumirEnvio = (resultados) => {
    const enviados = resultados.filter((resultado) => resultado.status === 'enviado').length;
    const erros = resultados.filter((resultado) => resultado.status === 'erro').length;
    return { enviados, erros, pulados: resultados.length - enviados - erros };
};

export const mensagemErro = (error, padrao) => {
    const erros = error?.response?.status === 400 ? Object.values(error.response.data?.errors || {}).flat() : [];
    return erros[0] || padrao;
};
