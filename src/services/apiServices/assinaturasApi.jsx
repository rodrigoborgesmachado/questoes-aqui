import axios from 'axios';
import api from './serviceApi';

export const PEDIDOS_OFERTAS_URL = `${import.meta.env.PROD ? 'https://api-pedido.sunsalesystem.com.br' : 'https://localhost:7157'}/public/questoes-aqui/offers`;

const assinaturasApi = {
    assinar: async (offerKey, cpf, couponCode) => {
        const response = await api.post('/Assinaturas/assinar', { offerKey, cpf, couponCode: couponCode || undefined });
        return response.data;
    },

    minha: async () => {
        const response = await api.get('/Assinaturas/minha');
        return response.data;
    },

    cancelar: async () => {
        const response = await api.post('/Assinaturas/cancelar');
        return response.data;
    },

    limiteDiario: async () => {
        const response = await api.get('/Assinaturas/limiteDiario');
        return response.data;
    },

    ofertas: async () => {
        const response = await axios.get(PEDIDOS_OFERTAS_URL);
        return response.data;
    },
};

export default assinaturasApi;
