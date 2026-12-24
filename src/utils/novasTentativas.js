export const INTERVALOS_TENTATIVAS = [1000, 3000];

// A API devolve 400 com success false em exceções internas.
export const isFalhaTemporaria = (error) => {
    if (!error?.isAxiosError) return false;
    const { status, data } = error.response || {};
    return !status || status === 408 || status === 429 || status >= 500 || (status === 400 && data?.success === false);
};

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const comNovasTentativas = async (buscar, { intervalos = INTERVALOS_TENTATIVAS, continuar = () => true } = {}) => {
    for (let tentativa = 0; ; tentativa++) {
        try {
            return await buscar();
        } catch (error) {
            if (tentativa >= intervalos.length || !isFalhaTemporaria(error) || !continuar()) throw error;
            await esperar(intervalos[tentativa]);
            if (!continuar()) throw error;
        }
    }
};
