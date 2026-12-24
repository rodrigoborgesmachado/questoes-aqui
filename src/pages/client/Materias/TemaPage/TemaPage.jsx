import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { setLoading } from '../../../../services/redux/loadingSlice';
import publicQuestoesApi from '../../../../services/apiServices/publicQuestoesApi';
import aulasApi from '../../../../services/apiServices/aulasApi';
import Pagination from '../../../../components/common/Pagination/Pagination';
import Seo from '../../../../components/common/Seo/Seo';
import PremiumConvite from '../../../../components/client/Assinatura/PremiumConvite';
import MaterialConteudo from '../../../../components/client/MaterialConteudo/MaterialConteudo';
import QuestionListItem from '../../../../components/client/QuestionListItem/QuestionListItem';
import { selectIsPremium } from '../../../../services/redux/assinaturaSlice';
import { videoEmbedUrl } from '../../../../utils/aulas';
import { MATERIAS_PATH, quantidadeQuestoes, temaPath } from '../../../../utils/materias';

const QUANTITY = 10;

const TemaPage = () => {
    const { temaId } = useParams();
    const dispatch = useDispatch();
    const isPremium = useSelector(selectIsPremium);
    const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
    const isCarregada = useSelector((state) => state.assinatura.carregada);
    const isBloqueado = !isPremium && (!isAuthenticated || isCarregada);
    const [tema, setTema] = useState(null);
    const [material, setMaterial] = useState(null);
    const [completo, setCompleto] = useState(null);
    const [items, setItems] = useState([]);
    const [page, setPage] = useState(1);
    const [totalItens, setTotalItens] = useState(0);
    const totalPages = Math.ceil(totalItens / QUANTITY);

    useEffect(() => {
        const fetchTema = async () => {
            try {
                const [incidenciaResponse, materialResponse] = await Promise.all([
                    publicQuestoesApi.getIncidenciaTemas({}),
                    publicQuestoesApi.getMaterialTema(temaId),
                ]);
                const materia = (incidenciaResponse.object?.materias || []).find((item) => item.temas.some((t) => `${t.codigoTema}` === temaId));
                const encontrado = materia?.temas.find((t) => `${t.codigoTema}` === temaId);
                const publicado = materialResponse.object || null;
                setTema(encontrado ? { ...encontrado, materia: materia.materia } : publicado?.tema ? { codigoTema: publicado.codigoTema, tema: publicado.tema.nome, materia: publicado.tema.materia } : null);
                setMaterial(publicado);
            } catch {
                toast.error('Erro ao buscar o tema.');
            }
        };
        fetchTema();
    }, [temaId]);

    useEffect(() => {
        if (!isPremium || !material) {
            return;
        }

        const fetchCompleto = async () => {
            try {
                const response = await aulasApi.getMaterialTema(temaId);
                setCompleto(response.object || null);
            } catch {
                toast.error('Erro ao buscar o material.');
            }
        };
        fetchCompleto();
    }, [temaId, isPremium, material]);

    useEffect(() => {
        const fetchQuestoes = async () => {
            dispatch(setLoading(true));
            try {
                const response = await publicQuestoesApi.getQuestoesTema({ codigoTema: temaId, page, quantity: QUANTITY });
                setItems(response.object || []);
                setTotalItens(response.total || 0);
            } catch {
                toast.error('Erro ao buscar as questões.');
            } finally {
                dispatch(setLoading(false));
            }
        };
        fetchQuestoes();
    }, [temaId, page, dispatch]);

    const handlePageChange = (newPage) => {
        if (newPage > 0 && newPage <= totalPages) {
            setPage(newPage);
        }
    };

    const nome = tema?.tema || 'Tema';
    const video = completo?.videoUrl ? videoEmbedUrl(completo.videoUrl) : null;

    return (
        <>
            <Seo title={tema ? `${nome} - ${tema.materia}` : nome} description={material?.resumo || `Material de estudo e questões de provas anteriores sobre ${nome}.`} canonicalPath={tema ? temaPath(tema) : undefined} />
            <Link to={MATERIAS_PATH} className="link-secondary small d-inline-block mb-3">
                <i className="bi bi-arrow-left me-1" aria-hidden="true"></i>Matérias e temas
            </Link>

            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body">
                    {tema && <p className="small text-body-secondary mb-1">{tema.materia}{tema.quantidade ? ` · ${quantidadeQuestoes(tema.quantidade)}` : ''}</p>}
                    <h1 className="h4 mb-2">{material?.titulo || nome}</h1>
                    {material?.resumo && <p className="mb-0">{material.resumo}</p>}
                    {!material && <p className="text-body-secondary mb-0">O material deste tema está em preparação. Enquanto isso, pratique com as questões abaixo.</p>}
                </div>
            </div>

            {material && isBloqueado && (
                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-body">
                        <PremiumConvite motivo="material" compacto />
                    </div>
                </div>
            )}

            {completo && (
                <>
                    {video && (
                        <div className="ratio ratio-16x9 mb-4">
                            <iframe src={video} title={`Vídeo: ${completo.titulo || nome}`} allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe>
                        </div>
                    )}
                    {completo.videoUrl && !video && (
                        <a href={completo.videoUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline-primary mb-4">
                            <i className="bi bi-play-circle me-1" aria-hidden="true"></i>Assistir ao vídeo
                        </a>
                    )}
                    {completo.conteudo && (
                        <div className="card border-0 shadow-sm mb-4">
                            <div className="card-body">
                                <MaterialConteudo conteudo={completo.conteudo} />
                            </div>
                        </div>
                    )}
                </>
            )}

            <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-3">
                <h2 className="h5 mb-0">Questões sobre o tema</h2>
                <span className="small text-body-secondary">{quantidadeQuestoes(totalItens)}</span>
            </div>
            <div className="d-grid gap-3">
                {items.map((item) => (
                    <QuestionListItem key={item.Id} questao={item} answerUrl={`/praticar?id=${item.Id}`} />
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

export default TemaPage;
