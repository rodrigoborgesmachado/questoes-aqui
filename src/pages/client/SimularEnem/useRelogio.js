import { useEffect, useState } from 'react';
import { restanteAte } from '../../../utils/simuladoEnem';

// O prazo vem do servidor; recalcular pelo horário evita atraso quando a aba fica em segundo plano.
export default function useRelogio(prazo) {
    const [agora, setAgora] = useState(() => Date.now());
    useEffect(() => {
        if (!prazo) return undefined;
        const atualizar = () => setAgora(Date.now());
        const timer = setInterval(atualizar, 1000);
        document.addEventListener('visibilitychange', atualizar);
        return () => {
            clearInterval(timer);
            document.removeEventListener('visibilitychange', atualizar);
        };
    }, [prazo]);
    return prazo ? restanteAte(prazo, agora) : null;
}
