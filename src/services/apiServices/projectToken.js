export const PROJECT_TOKEN_HEADER = 'X-Project-Token';

export const PROJECT_TOKEN = '00623addc41242a77a83885ab995d86fd92cda26a1db45a0b7651f7a9c1aff34';

export const isPublicQuestoesRequest = (url = '') => url.startsWith('/PublicQuestoes');

export const buildProjectTokenHeaders = (url, token) => (token && isPublicQuestoesRequest(url) ? { [PROJECT_TOKEN_HEADER]: token } : {});
