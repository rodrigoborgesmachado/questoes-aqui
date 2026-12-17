import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import simuladosEnemApi from '../../../services/apiServices/simuladosEnemApi';
import { selectIsPremium } from '../../../services/redux/assinaturaSlice';
import { descreverEtapa, tentativaParaContinuar } from '../../../utils/simuladoEnem';
import PremiumSelo from '../Assinatura/PremiumSelo';

const montarTexto = (tentativa) => {
    if (!tentativa) return { titulo: 'Simular o Enem', texto: 'Faça os dois dias e a redação de um ano anterior e veja sua nota estimada por área, calculada pela TRI, com a média geral.', acao: 'Escolher o ano' };
    if (tentativa.etapa) return { titulo: `Enem ${tentativa.ano} em andamento`, texto: `${descreverEtapa(tentativa.etapa, tentativa.ano).titulo}: o relógio está correndo. O que você já fez está salvo.`, acao: 'Continuar agora' };
    return { titulo: `Continue o Enem ${tentativa.ano}`, texto: `Você concluiu ${tentativa.concluidas} de 3 etapas. Termine as que faltam para ver sua média geral estimada.`, acao: 'Continuar o simulado' };
};

export default function SimularEnemCard() {
    const [tentativa, setTentativa] = useState(null);
    const isPremium = useSelector(selectIsPremium);

    useEffect(() => {
        let active = true;
        simuladosEnemApi.listar().then((lista) => active && setTentativa(tentativaParaContinuar(lista))).catch(() => {});
        return () => { active = false; };
    }, []);

    const { titulo, texto, acao } = montarTexto(tentativa);
    return (
        <section className="card border-0 shadow-sm" aria-labelledby="home-simular-enem">
            <div className="card-body p-4 d-flex flex-wrap align-items-center gap-3">
                <span className="client-icon-circle"><i className="bi bi-stopwatch fs-5" aria-hidden="true"></i></span>
                <div className="flex-grow-1" style={{ flexBasis: '16rem' }}>
                    <h2 id="home-simular-enem" className="h5 mb-1">{titulo}{!tentativa && !isPremium && <> <PremiumSelo /></>}</h2>
                    <p className="small text-body-secondary mb-0">{texto}</p>
                </div>
                <Link to={tentativa?.url ?? '/enem/simular'} className="btn btn-primary">{acao}</Link>
            </div>
        </section>
    );
}
