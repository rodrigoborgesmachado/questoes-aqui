import api from './serviceApi';

export default {
    resumo: async (params) => (await api.get('/Admin/SimuladosEnem/resumo', { params })).data,
};
