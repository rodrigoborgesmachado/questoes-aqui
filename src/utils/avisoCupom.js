import { normalizarCupom } from './cupom.js';

const AVISO_STORAGE_KEY = 'questoesaqui-aviso-cupom';
const ROTAS_SEM_AVISO = [/^\/simulados\/prova\//, /^\/enem\/simular\/[^/]+\/[^/]+\/[^/]+/, /^\/avaliacoes\/[^/]+\/?$/];

// Ao trocar de campanha, o cupom precisa estar cadastrado no Sunsale Pedidos.
export const avisoCupom = {
    codigo: 'NATAL50',
    texto: 'Presente de Natal: 50% de desconto na primeira cobrança do Premium.',
    validade: 'Até 31/12',
    fim: '2026-12-31T23:59:59-03:00',
};

export const avisoFechado = () => {
    try {
        return localStorage.getItem(AVISO_STORAGE_KEY) === avisoCupom.codigo;
    } catch {
        return false;
    }
};

export const fecharAviso = () => {
    try {
        localStorage.setItem(AVISO_STORAGE_KEY, avisoCupom.codigo);
    } catch { /* O aviso volta no próximo acesso. */ }
};

export const campanhaAtiva = (agora = Date.now()) => agora <= Date.parse(avisoCupom.fim);

export const linkAviso = `/planos?cupom=${encodeURIComponent(normalizarCupom(avisoCupom.codigo))}`;

export const deveExibirAviso = ({ app, isAuthenticated, isPremium, assinatura, pathname, agora = Date.now() }) => !app
    && !isPremium
    && (!isAuthenticated || Boolean(assinatura))
    && campanhaAtiva(agora)
    && !ROTAS_SEM_AVISO.some((rota) => rota.test(pathname));
