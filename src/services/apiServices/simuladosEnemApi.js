import api from './serviceApi';

const simuladosEnemApi = {
    anos: async () => (await api.get('/SimuladosEnem/anos')).data,
    listar: async (ano, notas) => (await api.get('/SimuladosEnem', { params: { ano, notas } })).data,
    obter: async (id) => (await api.get(`/SimuladosEnem/${id}`)).data,
    criar: async (ano, nova = false) => (await api.post('/SimuladosEnem', { ano, nova })).data,
    iniciar: async (id, etapa, escolha = {}) => (await api.post(`/SimuladosEnem/${id}/etapas/${etapa}/iniciar`, escolha)).data,
    responder: async (id, etapa, respostas) => (await api.put(`/SimuladosEnem/${id}/etapas/${etapa}/respostas`, { respostas })).data,
    finalizar: async (id, etapa) => (await api.post(`/SimuladosEnem/${id}/etapas/${etapa}/finalizar`)).data,
};

export default simuladosEnemApi;
