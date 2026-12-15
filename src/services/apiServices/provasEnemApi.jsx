import api from './serviceApi';

const provasEnemApi = {
    getByProva: async (codigoProva) => {
        const response = await api.get('/ProvasEnem', { params: { codigoProva } });
        return response.data;
    },

    save: async (itemData) => {
        const response = await api.put('/ProvasEnem', itemData);
        return response.data;
    },

    delete: async (codigoProva) => {
        const response = await api.delete('/ProvasEnem', { params: { codigoProva } });
        return response.data;
    },

    carga: async (codigoProva, conteudo) => {
        const response = await api.post('/ProvasEnem/carga', { codigoProva, conteudo });
        return response.data;
    },

    getCadernos: async (codigoProva) => {
        const response = await api.get('/ProvasEnem/cadernos', { params: { codigoProva } });
        return response.data;
    },
};

export default provasEnemApi;
