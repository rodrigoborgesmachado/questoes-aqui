import api from './serviceApi';

const notaEnemApi = {
    calcular: async (itemData) => {
        const response = await api.post('/NotaEnem/calcular', itemData);
        return response.data;
    },

    getBySimulado: async (codigoSimulado) => {
        const response = await api.get('/NotaEnem/simulado', { params: { codigoSimulado } });
        return response.data;
    },
};

export default notaEnemApi;
