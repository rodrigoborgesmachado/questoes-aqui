import api from './serviceApi';

const redacoesApi = {
    listar: async (params = {}) => (await api.get('/Redacoes', { params: { instituicao: 'ufu', exame: 'vestibular', ...params } })).data,
    resumo: async () => (await api.get('/Redacoes/resumo', { params: { instituicao: 'ufu', exame: 'vestibular' } })).data,
    obter: async (id) => (await api.get(`/Redacoes/${id}`)).data,
    salvar: async (id, request) => (await api.put(`/Redacoes/${id}`, request)).data,
    corrigir: async (id, versao) => (await api.post(`/Redacoes/${id}/corrigir`, null, { params: { versao }, timeout: 150000 })).data,
};

export default redacoesApi;
