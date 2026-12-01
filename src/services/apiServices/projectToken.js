export const PROJECT_TOKEN_HEADER = 'X-Project-Token';

export const isPublicQuestoesRequest = (url = '') => url.startsWith('/PublicQuestoes');

export const buildProjectTokenHeaders = (url, token) => (token && isPublicQuestoesRequest(url) ? { [PROJECT_TOKEN_HEADER]: token } : {});
