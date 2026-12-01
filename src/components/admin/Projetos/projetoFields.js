export const MAX_PROJETO_NOME = 100;
export const MAX_PROJETO_DESCRICAO = 500;

export const createEmptyProjeto = () => ({
    nome: '',
    descricao: '',
    origin: '',
});

export const toProjetoForm = (item = {}) => {
    const emptyForm = createEmptyProjeto();
    return Object.keys(emptyForm).reduce((form, field) => ({ ...form, [field]: item[field] ?? emptyForm[field] }), {});
};

export const normalizeOrigin = (value) => {
    try {
        const url = new URL(`${value ?? ''}`.trim());
        return ['http:', 'https:'].includes(url.protocol) ? url.origin : null;
    } catch {
        return null;
    }
};

export const validateProjeto = (formData) => {
    const nome = formData.nome?.trim() ?? '';
    if (!nome) {
        return 'O nome é obrigatório.';
    }
    if (nome.length > MAX_PROJETO_NOME) {
        return `O nome deve ter no máximo ${MAX_PROJETO_NOME} caracteres.`;
    }
    if ((formData.descricao?.trim() ?? '').length > MAX_PROJETO_DESCRICAO) {
        return `A descrição deve ter no máximo ${MAX_PROJETO_DESCRICAO} caracteres.`;
    }
    if (!normalizeOrigin(formData.origin)) {
        return 'Informe uma origin válida (ex.: https://meusite.com.br).';
    }
    return null;
};

export const isProjetoAtivo = (item = {}) => `${item.isActive}` === '1';

export const buildStatusPayload = (item) => ({ ...item, isActive: isProjetoAtivo(item) ? '0' : '1' });

export const buildProjetoPayload = (formData, original = {}) => ({
    ...original,
    nome: formData.nome.trim(),
    descricao: formData.descricao?.trim() || null,
    origin: normalizeOrigin(formData.origin),
});
