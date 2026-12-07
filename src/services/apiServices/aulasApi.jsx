import api from './serviceApi';

const aulasApi = {
    getAula: async (codigoProva, codigoTema) => {
        const response = await api.get(`/Aulas/prova/${codigoProva}/tema/${codigoTema}`);
        return response.data;
    },

    getMaterialTema: async (codigoTema) => {
        const response = await api.get(`/Aulas/tema/${codigoTema}`);
        return response.data;
    },
};

export default aulasApi;
