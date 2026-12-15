import api from './serviceApi';

const modalidade = (exame) => ({ instituicao: exame?.instituicao || 'ufu', exame: exame?.exame || 'vestibular' });

const redacoesApi = {
    listar: async (params = {}, exame) => (await api.get('/Redacoes', { params: { ...modalidade(exame), ...params } })).data,
    resumo: async (exame) => (await api.get('/Redacoes/resumo', { params: modalidade(exame) })).data,
    obter: async (id) => (await api.get(`/Redacoes/${id}`)).data,
    salvar: async (id, request) => (await api.put(`/Redacoes/${id}`, request)).data,
    corrigir: async (id, versao) => (await api.post(`/Redacoes/${id}/corrigir`, null, { params: { versao }, timeout: 150000 })).data,
};

export default redacoesApi;
