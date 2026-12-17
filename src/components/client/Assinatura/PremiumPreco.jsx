import React, { useEffect, useState } from 'react';
import assinaturasApi from '../../../services/apiServices/assinaturasApi';
import { descreverMenorPreco, montarPlanos } from '../../../utils/assinatura';

const PremiumPreco = ({ className = '' }) => {
    const [preco, setPreco] = useState('');

    useEffect(() => {
        let active = true;
        assinaturasApi.ofertas()
            .then((ofertas) => active && setPreco(descreverMenorPreco(montarPlanos(ofertas))))
            .catch(() => {});
        return () => { active = false; };
    }, []);

    return preco ? <p className={`fw-semibold ${className}`}>{preco}</p> : null;
};

export default PremiumPreco;
