export const MAX_TEMA_MATERIA = 300;
export const MAX_TEMA_NOME = 255;
export const MAX_MATERIAL_TITULO = 300;
export const MAX_MATERIAL_RESUMO = 1000;
export const MAX_MATERIAL_VIDEO = 500;
export const STATUS_MATERIAL = ['Rascunho', 'Publicado'];

export const createEmptyTema = () => ({
    materia: '',
    nome: '',
    codigoTemaPai: '',
});

export const toTemaForm = (item = {}) => ({
    materia: item.materia ?? '',
    nome: item.nome ?? '',
    codigoTemaPai: item.codigoTemaPai ? `${item.codigoTemaPai}` : '',
});

export const validateTema = (formData) => {
    const materia = formData.materia?.trim() ?? '';
    const nome = formData.nome?.trim() ?? '';
    if (!materia || !nome) {
        return 'Matéria e nome do tema são obrigatórios.';
    }
    if (materia.length > MAX_TEMA_MATERIA) {
        return `A matéria deve ter no máximo ${MAX_TEMA_MATERIA} caracteres.`;
    }
    if (nome.length > MAX_TEMA_NOME) {
        return `O nome deve ter no máximo ${MAX_TEMA_NOME} caracteres.`;
    }
    return null;
};

export const isTemaAtivo = (item = {}) => `${item.isActive}` === '1';

export const buildTemaStatusPayload = (item) => ({ ...item, isActive: isTemaAtivo(item) ? '0' : '1' });

export const buildTemaPayload = (formData, original = {}) => ({
    ...original,
    materia: formData.materia.trim(),
    nome: formData.nome.trim(),
    codigoTemaPai: formData.codigoTemaPai ? Number(formData.codigoTemaPai) : null,
});

export const listMaterias = (temas = []) => [...new Set(temas.map((tema) => tema.materia))].sort((a, b) => a.localeCompare(b, 'pt-BR'));

export const temasPai = (temas = [], materia = '', codigo) => temas.filter((tema) => tema.materia === materia.trim() && tema.codigo !== Number(codigo));

export const createEmptyMaterial = () => ({
    titulo: '',
    resumo: '',
    conteudo: '',
    videoUrl: '',
    status: 'Rascunho',
});

export const toMaterialForm = (item = {}) => {
    const emptyForm = createEmptyMaterial();
    return Object.keys(emptyForm).reduce((form, field) => ({ ...form, [field]: item[field] ?? emptyForm[field] }), {});
};

export const validateMaterial = (formData) => {
    const titulo = formData.titulo?.trim() ?? '';
    const videoUrl = formData.videoUrl?.trim() ?? '';
    if (!titulo) {
        return 'O título é obrigatório.';
    }
    if (titulo.length > MAX_MATERIAL_TITULO) {
        return `O título deve ter no máximo ${MAX_MATERIAL_TITULO} caracteres.`;
    }
    if ((formData.resumo?.trim() ?? '').length > MAX_MATERIAL_RESUMO) {
        return `O resumo deve ter no máximo ${MAX_MATERIAL_RESUMO} caracteres.`;
    }
    if (!formData.conteudo?.trim()) {
        return 'O conteúdo é obrigatório.';
    }
    if (videoUrl && (videoUrl.length > MAX_MATERIAL_VIDEO || !videoUrl.startsWith('https://'))) {
        return `O vídeo deve ser um link https de até ${MAX_MATERIAL_VIDEO} caracteres.`;
    }
    if (!STATUS_MATERIAL.includes(formData.status)) {
        return 'Status inválido.';
    }
    return null;
};

export const buildMaterialPayload = (formData, codigoTema, original = {}) => ({
    codigo: original.codigo ?? 0,
    codigoTema: Number(codigoTema),
    titulo: formData.titulo.trim(),
    resumo: formData.resumo?.trim() || null,
    conteudo: formData.conteudo,
    videoUrl: formData.videoUrl?.trim() || null,
    status: formData.status,
});
