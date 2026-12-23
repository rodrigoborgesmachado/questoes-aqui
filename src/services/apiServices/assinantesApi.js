import api from './serviceApi';

export default {
    resumo: async () => (await api.get('/Admin/Assinantes/resumo')).data,
    listar: async (params) => (await api.get('/Admin/Assinantes', { params })).data,
};
