import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { ehApp } from '../../../services/plataforma';
import { selectIsPremium } from '../../../services/redux/assinaturaSlice';
import { avisoCupom, avisoFechado, deveExibirAviso, fecharAviso, linkAviso } from '../../../utils/avisoCupom';

const AvisoCupom = () => {
    const { pathname } = useLocation();
    const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
    const assinatura = useSelector((state) => state.assinatura.dados);
    const isPremium = useSelector(selectIsPremium);
    const [fechado, setFechado] = useState(avisoFechado);

    if (fechado || !deveExibirAviso({ app: ehApp(), isAuthenticated, isPremium, assinatura, pathname })) {
        return null;
    }

    const handleFechar = () => {
        fecharAviso();
        setFechado(true);
    };

    return (
        <aside className="alert alert-success rounded-0 border-0 border-bottom mb-0 py-2" aria-label="Cupom de desconto">
            <div className="container-xl d-flex align-items-center gap-2">
                <div className="flex-grow-1 d-flex flex-wrap align-items-center justify-content-center gap-2">
                    <span><i className="bi bi-gift me-2" aria-hidden="true"></i>{avisoCupom.texto} Cupom <strong>{avisoCupom.codigo}</strong>. {avisoCupom.validade}.</span>
                    <a href={linkAviso} className="btn btn-success btn-sm">Usar cupom</a>
                </div>
                <button type="button" className="btn-close flex-shrink-0" onClick={handleFechar} aria-label="Fechar aviso"></button>
            </div>
        </aside>
    );
};

export default AvisoCupom;
