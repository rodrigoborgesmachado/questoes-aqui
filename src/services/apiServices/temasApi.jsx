import api from './serviceApi';

const temasApi = {
    getAll: async (params) => {
        const response = await api.get('/Temas', { params });
        return response.data;
    },

    getById: async (id) => {
        const response = await api.get('/Temas/getById', { params: { id } });
        return response.data;
    },

    create: async (itemData) => {
        const response = await api.post('/Temas', itemData);
        return response.data;
    },

    update: async (itemData) => {
        const response = await api.put('/Temas', itemData);
        return response.data;
    },
};

export default temasApi;
