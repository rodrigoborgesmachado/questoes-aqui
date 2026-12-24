const MARCACAO_CAPITULO = /class="(?:quadro|exercicio)[ "]/;

export const montarCapitulo = (html) => {
    const conteudo = html || '';
    if (!MARCACAO_CAPITULO.test(conteudo)) {
        return { html: conteudo, secoes: [], isCapitulo: false };
    }

    const secoes = [];
    const htmlComIds = conteudo.replace(/<h3>([\s\S]*?)<\/h3>/g, (_, titulo) => {
        const id = `secao-${secoes.length + 1}`;
        secoes.push({ id, titulo });
        return `<h3 id="${id}">${titulo}</h3>`;
    });

    return { html: htmlComIds, secoes, isCapitulo: true };
};
