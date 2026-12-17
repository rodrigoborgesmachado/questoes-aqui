import api from './serviceApi';

export default {
    destinatarios: async (cupom) => (await api.get('/Admin/CampanhasCupom/destinatarios', { params: { cupom } })).data,
    previa: async (campanha) => (await api.post('/Admin/CampanhasCupom/previa', campanha)).data,
    teste: async (campanha) => (await api.post('/Admin/CampanhasCupom/teste', campanha)).data,
    enviar: async (campanha) => (await api.post('/Admin/CampanhasCupom/enviar', campanha)).data,
    descadastrar: async (id) => (await api.post(`/DescadastroEmail/${encodeURIComponent(id)}`)).data,
};
