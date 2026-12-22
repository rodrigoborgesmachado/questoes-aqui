const chave = (usuario) => `questoesaqui-simulados-andamento:${usuario}`;

const lerTodos = (usuario) => {
    try {
        return JSON.parse(localStorage.getItem(chave(usuario))) || {};
    } catch {
        return {};
    }
};

const gravarTodos = (usuario, simulados) => {
    try {
        if (Object.keys(simulados).length > 0) localStorage.setItem(chave(usuario), JSON.stringify(simulados));
        else localStorage.removeItem(chave(usuario));
    } catch { /* Sem armazenamento local, o simulado segue só em memória. */ }
};

export const listarAndamento = (usuario) => Object.entries(lerTodos(usuario))
    .map(([codigoProva, simulado]) => ({ ...simulado, codigoProva }))
    .sort((a, b) => b.atualizado - a.atualizado);

export const obterAndamento = (usuario, codigoProva) => lerTodos(usuario)[codigoProva] ?? null;

export const salvarAndamento = (usuario, codigoProva, simulado, agora = Date.now()) => gravarTodos(usuario, { ...lerTodos(usuario), [codigoProva]: { ...simulado, atualizado: agora } });

// Só atualiza o que já existe, para não recriar um simulado finalizado ou removido em outra aba.
export const salvarTempoAndamento = (usuario, codigoProva, tempo) => {
    const simulados = lerTodos(usuario);
    if (simulados[codigoProva]) gravarTodos(usuario, { ...simulados, [codigoProva]: { ...simulados[codigoProva], tempo } });
};

export const removerAndamento = (usuario, codigoProva) => {
    const simulados = lerTodos(usuario);
    delete simulados[codigoProva];
    gravarTodos(usuario, simulados);
};

export const proximaPagina = (simulado) => (simulado ? Math.min(simulado.respostas.length + 1, simulado.total) : 1);
