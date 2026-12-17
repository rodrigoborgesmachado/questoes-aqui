export const PREMIUM_REQUIRED = 'PREMIUM_REQUIRED';
export const LIMITE_DIARIO = 'LIMITE_DIARIO';
export const LIMITE_DIARIO_PADRAO = 20;

export const codigoBloqueio = (error) => {
    const codigo = error?.response?.status === 403 ? error.response.data?.message : null;
    return [PREMIUM_REQUIRED, LIMITE_DIARIO].includes(codigo) ? codigo : null;
};

export const somenteDigitos = (valor = '') => String(valor).replace(/\D/g, '');

export const cpfValido = (valor) => {
    const cpf = somenteDigitos(valor);
    if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) {
        return false;
    }
    const digito = (tamanho) => {
        const soma = cpf.slice(0, tamanho).split('').reduce((total, numero, indice) => total + Number(numero) * (tamanho + 1 - indice), 0);
        const resto = (soma * 10) % 11;
        return resto === 10 ? 0 : resto;
    };
    return digito(9) === Number(cpf[9]) && digito(10) === Number(cpf[10]);
};

export const formatarPreco = (valor) => Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export const montarPlanos = (ofertas = []) => {
    const planos = ofertas
        .filter((oferta) => oferta?.Key && oferta.Amount > 0)
        .map((oferta) => {
            const meses = Math.max(Math.round((oferta.Durationdays || 30) / 30), 1);
            return { chave: oferta.Key, nome: oferta.Name, descricao: oferta.Description && oferta.Description !== oferta.Name ? oferta.Description : '', valor: oferta.Amount, meses, porMes: oferta.Amount / meses };
        })
        .sort((a, b) => a.meses - b.meses);
    const base = planos[0]?.porMes || 0;
    const maisLongo = planos[planos.length - 1]?.chave;
    return planos.map((plano) => ({
        ...plano,
        economia: base > 0 ? Math.round((1 - plano.porMes / base) * 100) : 0,
        destaque: planos.length > 1 && plano.chave === maisLongo,
    }));
};

export const descreverMenorPreco = (planos) => {
    const plano = [...planos].sort((a, b) => a.porMes - b.porMes)[0];
    if (!plano) return '';
    return plano.meses > 1 ? `A partir de ${formatarPreco(plano.porMes)} por mês no plano ${plano.nome.toLowerCase()}` : `${formatarPreco(plano.valor)} por mês`;
};

export const ehPremium = (assinatura, isAdmin) => Boolean(isAdmin || assinatura?.active);

export const limiteDiarioAtingido = (isPremium, respondidasHoje, limite) => !isPremium && respondidasHoje !== null && respondidasHoje >= limite;

export const simNao = (valor) => (valor === true ? 'Sim' : valor === false ? 'Não' : '-');
