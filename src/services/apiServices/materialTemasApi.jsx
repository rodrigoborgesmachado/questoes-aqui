import api from './serviceApi';

const materialTemasApi = {
    getAll: async (params) => {
        const response = await api.get('/MaterialTemas', { params });
        return response.data;
    },

    create: async (itemData) => {
        const response = await api.post('/MaterialTemas', itemData);
        return response.data;
    },

    update: async (itemData) => {
        const response = await api.put('/MaterialTemas', itemData);
        return response.data;
    },

    delete: async (id) => {
        const response = await api.delete('/MaterialTemas', { params: { id } });
        return response.data;
    },
};

export default materialTemasApi;
