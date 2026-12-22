import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import assinaturasApi from '../../../services/apiServices/assinaturasApi';
import { selectIsPremium, setAssinatura, setLimiteDiario } from '../../../services/redux/assinaturaSlice';
import { descartarCupomEnviado } from '../../../utils/cupom';

const ADSENSE_URL = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3347108086327951';
const ROTAS_SEM_ANUNCIO = ['/entrar', '/criar-conta', '/recuperar-senha', '/resetpass/', '/valida/', '/descadastrar/'];
const ESPERA_CONTEUDO_MS = 1500;

const AssinaturaLoader = () => {
    const dispatch = useDispatch();
    const { pathname } = useLocation();
    const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
    const carregada = useSelector((state) => state.assinatura.carregada);
    const isPremium = useSelector(selectIsPremium);
    const isLoading = useSelector((state) => state.loading.isLoading);
    const semAnuncio = ROTAS_SEM_ANUNCIO.some((rota) => pathname.startsWith(rota));

    useEffect(() => {
        if (!isAuthenticated) {
            return;
        }
        assinaturasApi.minha()
            .then((response) => {
                if (response.success && response.object?.active) descartarCupomEnviado();
                dispatch(setAssinatura(response.success ? response.object : null));
            })
            .catch(() => dispatch(setAssinatura(null)));
        assinaturasApi.limiteDiario()
            .then((response) => response.success && dispatch(setLimiteDiario(response.object)))
            .catch(() => {});
    }, [isAuthenticated, dispatch]);

    useEffect(() => {
        if ((isAuthenticated && !carregada) || isPremium || isLoading || semAnuncio || document.querySelector(`script[src="${ADSENSE_URL}"]`)) {
            return;
        }
        const timer = setTimeout(() => {
            const script = document.createElement('script');
            script.async = true;
            script.src = ADSENSE_URL;
            script.crossOrigin = 'anonymous';
            document.head.appendChild(script);
        }, ESPERA_CONTEUDO_MS);
        return () => clearTimeout(timer);
    }, [isAuthenticated, carregada, isPremium, isLoading, semAnuncio, pathname]);

    return null;
};

export default AssinaturaLoader;
