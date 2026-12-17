import React from 'react';
import { useSelector } from 'react-redux';
import PlanosLink from './PlanosLink';
import PremiumPreco from './PremiumPreco';
import PremiumVantagens from './PremiumVantagens';
import useOferecePremium from './useOferecePremium';

const PremiumHomeCard = () => {
    const oferecePremium = useOferecePremium();
    const respondidasHoje = useSelector((state) => state.assinatura.respondidasHoje);
    const limite = useSelector((state) => state.assinatura.limite);

    if (!oferecePremium) {
        return null;
    }

    return (
        <section className="card border-0 shadow-sm" aria-labelledby="home-premium-title">
            <div className="card-body p-4">
                <p className="small text-body-secondary mb-2">
                    Você está no plano gratuito: {respondidasHoje === null ? `até ${limite} questões por dia` : `${Math.min(respondidasHoje, limite)} de ${limite} questões usadas hoje`}.
                </p>
                <h2 id="home-premium-title" className="h5 mb-3"><i className="bi bi-gem text-app-primary me-2" aria-hidden="true"></i>Vá além com o Premium</h2>
                <PremiumVantagens columns="col-sm-6 col-xl-3" />
                <div className="d-flex flex-wrap align-items-center gap-3 mt-4">
                    <PlanosLink className="btn btn-primary">Conhecer o Premium</PlanosLink>
                    <PremiumPreco className="small mb-0" />
                </div>
            </div>
        </section>
    );
};

export default PremiumHomeCard;
