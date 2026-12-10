import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { setLoading } from '../../../../services/redux/loadingSlice';
import { selectIsPremium } from '../../../../services/redux/assinaturaSlice';
import publicQuestoesApi from '../../../../services/apiServices/publicQuestoesApi';
import Pagination from '../../../../components/common/Pagination/Pagination';
import Seo from '../../../../components/common/Seo/Seo';
import QuestionListItem from '../../../../components/client/QuestionListItem/QuestionListItem';
import { canonicalLocation, provaPath } from '../../../../utils/slug';
import { aulasPath } from '../../../../utils/aulas';
import { provaDescription, provaJsonLd } from '../../../../utils/seo';

const QUANTITY = 10;

const ProvaQuestoesPage = () => {
    const { provaId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const isPremium = useSelector(selectIsPremium);
    const [prova, setProva] = useState(null);
    const [items, setItems] = useState([]);
    const [page, setPage] = useState(1);
    const [totalItens, setTotalItens] = useState(0);
    const [provaComAulas, setProvaComAulas] = useState(null);
    const temAulas = provaComAulas === provaId;
    const totalPages = Math.ceil(totalItens / QUANTITY);

    useEffect(() => {
        if (String(prova?.Id) !== provaId) return;
        const destination = canonicalLocation(location, `/provas/${provaId}`, provaPath(prova));
        if (destination) navigate(destination, { replace: true });
    }, [prova, provaId, location, navigate]);

    useEffect(() => {
        const fetchProva = async () => {
            try {
                const response = await publicQuestoesApi.getProvaById(provaId);
                setProva(response.object || null);
            } catch {
                toast.error('Erro ao buscar a prova.');
            }
        };
        fetchProva();
    }, [provaId]);

    useEffect(() => {
        publicQuestoesApi.getAulasProva(provaId)
            .then((response) => setProvaComAulas(response.object?.aulas?.length > 0 ? provaId : null))
            .catch(() => setProvaComAulas(null));
    }, [provaId]);

    useEffect(() => {
        const fetchItems = async () => {
            dispatch(setLoading(true));
            try {
                const response = await publicQuestoesApi.getQuestoesPaginated({ page, quantity: QUANTITY, anexos: false, codigoProva: provaId });
                setItems(response.object || []);
                setTotalItens(response.total || 0);
            } catch {
                toast.error('Erro ao buscar as questões.');
            } finally {
                dispatch(setLoading(false));
            }
        };
        fetchItems();
    }, [page, provaId, dispatch]);

    const handlePageChange = (newPage) => {
        if (newPage > 0 && newPage <= totalPages) {
            setPage(newPage);
        }
    };

    return (
        <>
            <Seo title={prova?.nomeProva || 'Prova'} description={provaDescription(prova)} canonicalPath={prova && provaPath(prova)} jsonLd={prova && provaJsonLd(prova)} />
            <Link to="/provas" className="link-secondary small d-inline-block mb-3">
                <i className="bi bi-arrow-left me-1" aria-hidden="true"></i>Provas
            </Link>
            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body d-flex flex-wrap justify-content-between align-items-center gap-3">
                    <div>
                        <h1 className="h4 mb-1">{prova?.nomeProva || 'Prova'}</h1>
                        <p className="text-body-secondary small mb-0">
                            {[prova?.banca, prova?.local, prova?.dataAplicacao].filter(Boolean).join(' · ')}
                            {totalItens > 0 && ` · ${totalItens} questões`}
                        </p>
                    </div>
                    <div className="d-flex flex-wrap gap-2">
                        {temAulas && <Link to={aulasPath(provaId)} className="btn btn-outline-primary"><i className="bi bi-mortarboard me-1" aria-hidden="true"></i>Aulas</Link>}
                        <Link to={`/praticar?codigoProva=${provaId}`} className="btn btn-outline-primary">Resolver em sequência</Link>
                        <Link to={`/simulados/prova/${provaId}`} className="btn btn-primary">{!isPremium && <i className="bi bi-lock-fill me-1" title="Exclusivo Premium" aria-label="Exclusivo Premium"></i>}Fazer simulado</Link>
                    </div>
                </div>
            </div>

            <div className="d-grid gap-3">
                {items.map((item, index) => (
                    <QuestionListItem key={item.Id} questao={item} answerUrl={`/praticar?codigoProva=${provaId}&inicio=${(page - 1) * QUANTITY + index + 1}`} />
                ))}
            </div>

            {items.length === 0 && <p className="text-body-secondary">Nenhuma questão encontrada.</p>}

            {totalPages > 1 && (
                <div className="d-flex justify-content-end mt-4">
                    <Pagination page={page} totalPages={totalPages} onPageChange={handlePageChange} />
                </div>
            )}
        </>
    );
};

export default ProvaQuestoesPage;
