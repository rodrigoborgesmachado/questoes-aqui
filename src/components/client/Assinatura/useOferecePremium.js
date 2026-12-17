import { useSelector } from 'react-redux';
import { ehApp } from '../../../services/plataforma';
import { selectIsPremium } from '../../../services/redux/assinaturaSlice';

const useOferecePremium = () => {
    const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
    const assinatura = useSelector((state) => state.assinatura.dados);
    const isPremium = useSelector(selectIsPremium);

    return !ehApp() && !isPremium && (!isAuthenticated || Boolean(assinatura));
};

export default useOferecePremium;
