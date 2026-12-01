import api from './serviceApi';

const projetosApi = {
    getAll: async () => {
        const response = await api.get('/Projetos/getAll');
        return response.data;
    },

    getById: async (id) => {
        const response = await api.get('/Projetos/getById', { params: { id } });
        return response.data;
    },

    create: async (itemData) => {
        const response = await api.post('/Projetos', itemData);
        return response.data;
    },

    update: async (itemData) => {
        const response = await api.put('/Projetos', itemData);
        return response.data;
    },

    gerarToken: async (id) => {
        const response = await api.put('/Projetos/gerarToken', null, { params: { id } });
        return response.data;
    },

    delete: async (id) => {
        const response = await api.delete('/Projetos', { params: { id } });
        return response.data;
    },
};

export default projetosApi;
