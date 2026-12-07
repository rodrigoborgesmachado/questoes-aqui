import { slugify } from './slug.js';

export const MATERIAS_PATH = '/materias';

export const temaPath = (tema) => {
    const slug = slugify([tema.materia, tema.tema].filter(Boolean).join(' '));
    return `${MATERIAS_PATH}/${tema.codigoTema}${slug ? `/${slug}` : ''}`;
};

export const filtrarMaterias = (materias = [], busca = '') => {
    const termo = slugify(busca);
    if (!termo) {
        return materias;
    }

    return materias
        .map((materia) => slugify(materia.materia).includes(termo)
            ? materia
            : { ...materia, temas: materia.temas.filter((tema) => slugify(tema.tema).includes(termo)) })
        .filter((materia) => materia.temas.length > 0);
};

export const quantidadeQuestoes = (quantidade) => `${quantidade} ${quantidade === 1 ? 'questão' : 'questões'}`;
