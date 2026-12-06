import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { setLoading } from '../../../../services/redux/loadingSlice';
import publicQuestoesApi from '../../../../services/apiServices/publicQuestoesApi';
import Seo from '../../../../components/common/Seo/Seo';
import PremiumConvite from '../../../../components/client/Assinatura/PremiumConvite';
import { selectIsPremium } from '../../../../services/redux/assinaturaSlice';
import { aulaPath, aulasPath, aulaVista, lerAulasVistas } from '../../../../utils/aulas';
import { provaPath } from '../../../../utils/slug';

const ProvaAulasPage = () => {
    const { provaId } = useParams();
    const dispatch = useDispatch();
    const isPremium = useSelector(selectIsPremium);
    const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
    const isCarregada = useSelector((state) => state.assinatura.carregada);
    const isBloqueado = !isPremium && (!isAuthenticated || isCarregada);
    const [prova, setProva] = useState(null);
    const [aulas, setAulas] = useState(null);
    const [vistas] = useState(() => lerAulasVistas(localStorage));

    useEffect(() => {
        const fetchDados = async () => {
            dispatch(setLoading(true));
            try {
                const [provaResponse, aulasResponse] = await Promise.all([
                    publicQuestoesApi.getProvaById(provaId),
                    publicQuestoesApi.getAulasProva(provaId),
                ]);
                setProva(provaResponse.object || null);
                setAulas(aulasResponse.object?.aulas || []);
            } catch {
                toast.error('Erro ao buscar as aulas da prova.');
                setAulas([]);
            } finally {
                dispatch(setLoading(false));
            }
        };
        fetchDados();
    }, [provaId, dispatch]);

    const nomeProva = prova?.nomeProva || 'Prova';
    const totalVistas = (aulas || []).filter((aula) => aulaVista(vistas, provaId, aula.codigoTema)).length;

    return (
        <>
            <Seo title={`Aulas - ${nomeProva}`} description={`Aulas dos temas que mais caem na prova ${nomeProva}, com material de estudo e questões para praticar.`} canonicalPath={aulasPath(provaId)} />
            <Link to={prova ? provaPath(prova) : `/provas/${provaId}`} className="link-secondary small d-inline-block mb-3">
                <i className="bi bi-arrow-left me-1" aria-hidden="true"></i>{nomeProva}
            </Link>
            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body">
                    <h1 className="h4 mb-1">Aulas - {nomeProva}</h1>
                    <p className="text-body-secondary small mb-0">
                        Os temas que mais caem nesta prova, do mais cobrado para o menos cobrado.
                        {aulas?.length > 0 && ` ${totalVistas} de ${aulas.length} aulas vistas.`}
                    </p>
                </div>
            </div>

            {isBloqueado && aulas?.length > 0 && (
                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-body">
                        <PremiumConvite motivo="aula" compacto />
                    </div>
                </div>
            )}

            <div className="d-grid gap-3">
                {(aulas || []).map((aula, index) => {
                    const vista = aulaVista(vistas, provaId, aula.codigoTema);
                    return (
                        <Link key={aula.codigoTema} to={aulaPath(provaId, aula.codigoTema)} className="card border-0 shadow-sm text-reset text-decoration-none">
                            <div className="card-body d-flex align-items-start gap-3">
                                <span className="badge text-bg-light border fs-6">{index + 1}</span>
                                <div className="flex-grow-1">
                                    <h2 className="h6 mb-1">{aula.titulo || aula.tema}</h2>
                                    <p className="small text-body-secondary mb-1">
                                        {[aula.materia, `${aula.quantidade} ${aula.quantidade === 1 ? 'questão' : 'questões'}`, `${Math.round(aula.percentual)}% da prova`].join(' · ')}
                                    </p>
                                    {aula.resumo && <p className="small mb-0">{aula.resumo}</p>}
                                    {!aula.temMaterial && <span className="badge text-bg-secondary">Material em breve</span>}
                                </div>
                                {isBloqueado
                                    ? <i className="bi bi-lock-fill text-body-secondary" aria-label="Premium"></i>
                                    : vista && <i className="bi bi-check-circle-fill text-success" aria-label="Aula vista"></i>}
                            </div>
                        </Link>
                    );
                })}
            </div>

            {aulas?.length === 0 && <p className="text-body-secondary">Ainda não há aulas para esta prova.</p>}
        </>
    );
};

export default ProvaAulasPage;
