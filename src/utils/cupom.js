const CUPOM_STORAGE_KEY = 'questoesaqui-cupom';

export const normalizarCupom = (valor) => String(valor || '').trim().toUpperCase();

const ler = () => {
    try {
        return JSON.parse(localStorage.getItem(CUPOM_STORAGE_KEY));
    } catch {
        return null;
    }
};

const gravar = (valor) => {
    try {
        if (valor) localStorage.setItem(CUPOM_STORAGE_KEY, JSON.stringify(valor));
        else localStorage.removeItem(CUPOM_STORAGE_KEY);
    } catch { /* O cupom ainda pode ser digitado nos planos. */ }
};

export const lerCupom = () => normalizarCupom(ler()?.codigo);

export const salvarCupom = (valor) => {
    const codigo = normalizarCupom(valor);
    gravar(codigo ? { codigo } : null);
};

export const capturarCupom = (search) => {
    const codigo = normalizarCupom(new URLSearchParams(search).get('cupom'));
    if (codigo) salvarCupom(codigo);
};

export const marcarCupomEnviado = (valor) => {
    const codigo = normalizarCupom(valor);
    if (codigo) gravar({ codigo, enviado: true });
};

export const descartarCupomEnviado = () => {
    if (ler()?.enviado) gravar(null);
};
