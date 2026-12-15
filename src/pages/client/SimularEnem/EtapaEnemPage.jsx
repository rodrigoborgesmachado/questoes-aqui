import { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import Seo from '../../../components/common/Seo/Seo';
import simuladosEnemApi from '../../../services/apiServices/simuladosEnemApi';
import { descreverEtapa, ETAPAS_ENEM } from '../../../utils/simuladoEnem';
import EtapaProva from './EtapaProva';
import EtapaRedacao from './EtapaRedacao';

export default function EtapaEnemPage() {
    const { ano, id, etapa } = useParams();
    const [dados, setDados] = useState(null);
    const [error, setError] = useState(false);
    const [retry, setRetry] = useState(0);
    const anoUrl = `/enem/simular/${ano}?tentativa=${encodeURIComponent(id)}`;

    useEffect(() => {
        let active = true;
        simuladosEnemApi.obter(id).then((simulado) => {
            if (!active) return;
            const item = simulado.etapas.find((valor) => valor.etapa === etapa);
            setDados({ etapa: item, prazo: Date.now() + (item?.restanteSegundos ?? 0) * 1000 });
            setError(false);
        }).catch(() => active && setError(true));
        return () => { active = false; };
    }, [id, etapa, retry]);

    if (!ETAPAS_ENEM.includes(etapa)) return <Navigate to={anoUrl} replace />;
    if (error) return <div className="alert alert-danger" role="alert">Não foi possível abrir a etapa. Suas respostas continuam salvas. <button type="button" className="btn btn-link p-0" onClick={() => setRetry((valor) => valor + 1)}>Tentar novamente</button></div>;
    if (!dados) return <p role="status">Carregando a etapa…</p>;
    if (dados.etapa?.situacao !== 'andamento') return <Navigate to={anoUrl} replace />;

    const props = { ano: Number(ano), id, dados, anoUrl };
    return <>
        <Seo noindex title={`Enem ${ano} · ${descreverEtapa(etapa, Number(ano)).titulo}`} />
        {etapa === 'redacao' ? <EtapaRedacao key={id} {...props} /> : <EtapaProva key={`${id}:${etapa}`} {...props} />}
    </>;
}
