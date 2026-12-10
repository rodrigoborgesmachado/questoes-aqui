import api from './serviceApi';

export default {
    listar: async (params) => (await api.get('/Admin/Redacoes', { params })).data,
    resumo: async (params) => (await api.get('/Admin/Redacoes/resumo', { params })).data,
    obter: async (id) => (await api.get(`/Admin/Redacoes/${id}`)).data,
};
