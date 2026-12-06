export const AULAS_VISTAS_KEY = 'aulasVistas';

export const aulasPath = (provaId) => `/provas/${provaId}/aulas`;

export const aulaPath = (provaId, codigoTema) => `${aulasPath(provaId)}/${codigoTema}`;

export const videoEmbedUrl = (url) => {
    let endereco;
    try {
        endereco = new URL(url);
    } catch {
        return null;
    }

    const host = endereco.hostname.replace(/^(www|m)\./, '');
    const partes = endereco.pathname.split('/').filter(Boolean);
    let youtube = null;

    if (host === 'youtu.be') {
        youtube = partes[0];
    } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
        youtube = ['embed', 'shorts', 'live'].includes(partes[0]) ? partes[1] : endereco.searchParams.get('v');
    } else if (host === 'vimeo.com' && /^\d+$/.test(partes[0] ?? '')) {
        return `https://player.vimeo.com/video/${partes[0]}`;
    }

    return youtube && /^[\w-]+$/.test(youtube) ? `https://www.youtube-nocookie.com/embed/${youtube}` : null;
};

const chaveAula = (provaId, codigoTema) => `${provaId}-${codigoTema}`;

export const lerAulasVistas = (storage) => {
    try {
        const vistas = JSON.parse(storage.getItem(AULAS_VISTAS_KEY));
        return Array.isArray(vistas) ? vistas : [];
    } catch {
        return [];
    }
};

export const aulaVista = (vistas, provaId, codigoTema) => vistas.includes(chaveAula(provaId, codigoTema));

export const marcarAulaVista = (storage, provaId, codigoTema) => {
    const vistas = lerAulasVistas(storage);
    const chave = chaveAula(provaId, codigoTema);
    if (!vistas.includes(chave)) {
        vistas.push(chave);
        storage.setItem(AULAS_VISTAS_KEY, JSON.stringify(vistas));
    }
    return vistas;
};
