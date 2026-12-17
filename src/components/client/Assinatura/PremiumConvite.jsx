import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import BaseModal from '../../common/Modals/BaseModal/BaseModal';
import { registrarEvento } from '../../../services/analytics';
import { ehApp } from '../../../services/plataforma';
import { avisoCupom, campanhaAtiva } from '../../../utils/avisoCupom';
import PlanosLink from './PlanosLink';
import PremiumPreco from './PremiumPreco';
import PremiumVantagens from './PremiumVantagens';

const textos = {
    redacao: { titulo: 'Treino de redação é Premium', texto: 'Pratique com propostas do Enem e da UFU, receba correção por IA e acompanhe o histórico das suas tentativas com o Premium.' },
    simulado: { titulo: 'Simulados são Premium', texto: 'Faça simulados completos com cronômetro e relatório de desempenho. Nas provas do Enem, você também recebe uma nota estimada por área, calculada pela TRI, sem vínculo com o Inep.' },
    limite: { titulo: 'Você chegou ao limite de hoje', texto: 'No plano gratuito são 20 questões por dia. Assine o Premium para resolver questões ilimitadas, sem anúncios.' },
    comentario: { titulo: 'Comentário completo no Premium', texto: 'Assine o Premium para ler a resolução comentada completa de todas as questões.' },
    comentar: { titulo: 'Comentar é Premium', texto: 'Assine o Premium para comentar e tirar suas dúvidas nas questões.' },
    aula: { titulo: 'Aulas são Premium', texto: 'Estude os temas que mais caem nesta prova com material, vídeo e questões para praticar assinando o Premium.' },
    material: { titulo: 'Material completo no Premium', texto: 'Assine o Premium para ler o material completo e assistir ao vídeo de todos os temas.' },
    sisu: { titulo: 'A lista de cursos é Premium', texto: 'Veja em quais cursos a sua nota fica acima ou perto do corte do Sisu, com filtros por estado, turno e curso. Comparar um curso por vez é gratuito.' },
    tema: { titulo: 'Tema exclusivo do Premium', texto: 'Assine o Premium para usar todos os temas de cores e estudar do seu jeito, sem anúncios.' },
};

const PremiumConvite = ({ motivo, compacto = false }) => {
    const { titulo, texto } = textos[motivo];
    const app = ehApp();

    useEffect(() => {
        if (!compacto) {
            registrarEvento('paywall_view', { motivo });
        }
    }, [motivo, compacto]);

    if (motivo === 'limite' && !compacto && !app) {
        return (
            <div className="text-center">
                <i className="bi bi-gem display-5 text-app-primary" aria-hidden="true"></i>
                <h2 className="h5 mt-3">{titulo}</h2>
                <p className="text-body-secondary">Suas 20 questões gratuitas voltam amanhã. Com o Premium, você continua agora:</p>
                <PremiumVantagens />
                <PremiumPreco className="mt-4 mb-2" />
                {campanhaAtiva() && <p className="small mb-2"><i className="bi bi-gift me-1" aria-hidden="true"></i>{avisoCupom.texto} Cupom <strong>{avisoCupom.codigo}</strong>. {avisoCupom.validade}.</p>}
                <PlanosLink className="btn btn-primary mt-2">Ver planos Premium</PlanosLink>
            </div>
        );
    }

    if (compacto) {
        return (
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 small">
                <span><i className="bi bi-lock-fill me-1 text-app-primary" aria-hidden="true"></i>{texto}</span>
                {!app && <Link to="/planos" className="btn btn-primary btn-sm">Ver planos</Link>}
            </div>
        );
    }

    return (
        <div className="text-center">
            <i className="bi bi-gem display-5 text-app-primary" aria-hidden="true"></i>
            <h2 className="h5 mt-3">{titulo}</h2>
            <p className="text-body-secondary">{app ? 'Este recurso é exclusivo para assinantes Premium.' : texto}</p>
            {!app && <Link to="/planos" className="btn btn-primary">Ver planos Premium</Link>}
        </div>
    );
};

export const PremiumModal = ({ motivo, onClose }) => (
    <BaseModal isOpen={Boolean(motivo)} title="Questões Aqui Premium" onClose={onClose}>
        {motivo && <PremiumConvite motivo={motivo} />}
    </BaseModal>
);

export default PremiumConvite;
