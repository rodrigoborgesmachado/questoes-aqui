import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { setLoading } from '../../../../services/redux/loadingSlice';
import publicQuestoesApi from '../../../../services/apiServices/publicQuestoesApi';
import QuestionView from '../../../../components/client/QuestionView/QuestionView';
import QuestionComments from '../../../../components/client/QuestionComments/QuestionComments';
import Seo from '../../../../components/common/Seo/Seo';
import { canonicalLocation, provaPath, questaoPath } from '../../../../utils/slug';
import { getQuestaoLinks, questaoDescription, questaoJsonLd, questaoLabel, questaoTitle } from '../../../../utils/seo';
import { getQuestionSummary } from '../../../../utils/questionHtml';
import { comNovasTentativas } from '../../../../utils/novasTentativas';

const QuestaoPublicaPage = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
    const [questaoCarregada, setQuestaoCarregada] = useState(null);
    const [erroId, setErroId] = useState(null);
    const [reload, setReload] = useState(0);
    const [showComments, setShowComments] = useState(false);
    const [linksQuestao, setLinksQuestao] = useState(null);
    const questao = questaoCarregada?.Id === Number(id) ? questaoCarregada : null;
    const links = questao && linksQuestao?.id === questao.Id ? linksQuestao : { mesmaMateria: [] };
    const answerUrl = `/praticar?id=${id}`;

    useEffect(() => {
        if (String(questao?.Id) !== id) return;
        const destination = canonicalLocation(location, `/questoes/${id}`, questaoPath(questao));
        if (destination) navigate(destination, { replace: true });
    }, [questao, id, location, navigate]);

    useEffect(() => {
        let active = true;
        const fetchItem = async () => {
            setErroId(null);
            dispatch(setLoading(true));
            try {
                const response = await comNovasTentativas(() => publicQuestoesApi.getQuestaoById(id), { continuar: () => active });
                if (active) setQuestaoCarregada(response.object || null);
            } catch {
                if (active) setErroId(id);
            } finally {
                if (active) dispatch(setLoading(false));
            }
        };
        fetchItem();
        return () => {
            active = false;
            dispatch(setLoading(false));
        };
    }, [id, reload, dispatch]);

    useEffect(() => {
        if (!questao?.codigoProva) {
            return;
        }
        const numero = questao.numeroQuestao;
        const fetchQuestoes = async (params) => {
            try {
                const response = await publicQuestoesApi.getQuestoesPaginated({ anexos: false, codigoProva: questao.codigoProva, ...params });
                return response.object || [];
            } catch {
                return [];
            }
        };
        const fetchLinks = async () => {
            const [anteriores, proximas, mesmaMateria] = await Promise.all([
                numero > 1 ? fetchQuestoes({ page: numero - 1, quantity: 1 }) : [],
                numero > 0 ? fetchQuestoes({ page: numero + 1, quantity: 1 }) : [],
                questao.materia ? fetchQuestoes({ page: 1, quantity: 6, materias: questao.materia }) : [],
            ]);
            const vizinhas = [
                ...anteriores.filter((item) => item.numeroQuestao === numero - 1),
                questao,
                ...proximas.filter((item) => item.numeroQuestao === numero + 1),
            ];
            setLinksQuestao({ ...getQuestaoLinks(vizinhas, questao), mesmaMateria: getQuestaoLinks(mesmaMateria, questao).mesmaMateria, id: questao.Id });
        };
        fetchLinks();
    }, [questao]);

    return (
        <div className="mx-auto" style={{ maxWidth: '900px' }}>
            <Seo title={questao ? questaoTitle(questao) : 'Questão'} description={questao && questaoDescription(questao)} canonicalPath={questao && questaoPath(questao)} jsonLd={questao && questaoJsonLd(questao)} />
            <button type="button" className="btn btn-link link-secondary small px-0 mb-3" onClick={() => navigate(-1)}>
                <i className="bi bi-arrow-left me-1" aria-hidden="true"></i>Voltar
            </button>
            {erroId === id && (
                <div className="alert alert-warning d-flex flex-wrap align-items-center justify-content-between gap-2" role="alert">
                    <span>Não foi possível carregar a questão agora.</span>
                    <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setReload((value) => value + 1)}>Tentar novamente</button>
                </div>
            )}
            {questao && (
                <div className="card border-0 shadow-sm">
                    <div className="card-body p-4">
                        <QuestionView questao={questao} onSelect={() => navigate(answerUrl)} />
                        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-4">
                            <span className="small text-body-secondary">
                                {isAuthenticated ? 'Escolha uma alternativa para responder.' : 'Entre na sua conta para responder e ver o gabarito.'}
                            </span>
                            <Link to={answerUrl} className="btn btn-primary">Responder esta questão</Link>
                        </div>
                        {!isAuthenticated && (showComments ? <QuestionComments questaoId={Number(id)} /> : (
                            <div className="mt-4 pt-4 border-top">
                                <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setShowComments(true)}>
                                    <i className="bi bi-chat-left-text me-1" aria-hidden="true"></i>Ver comentários
                                </button>
                                <p className="small text-body-secondary mt-2 mb-0">Os comentários podem revelar a resposta.</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            {questao && (
                <nav className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3" aria-label="Navegação entre questões">
                    {links.anterior ? (
                        <Link to={questaoPath(links.anterior)} className="btn btn-outline-secondary btn-sm">
                            <i className="bi bi-chevron-left me-1" aria-hidden="true"></i>{questaoLabel(links.anterior)}
                        </Link>
                    ) : <span></span>}
                    {questao.prova && <Link to={provaPath(questao.prova)} className="link-secondary small">{questao.prova.nomeProva}</Link>}
                    {links.proxima ? (
                        <Link to={questaoPath(links.proxima)} className="btn btn-outline-secondary btn-sm">
                            {questaoLabel(links.proxima)}<i className="bi bi-chevron-right ms-1" aria-hidden="true"></i>
                        </Link>
                    ) : <span></span>}
                </nav>
            )}
            {links.mesmaMateria.length > 0 && (
                <div className="mt-4">
                    <h2 className="h6">Mais questões de {questao.materia}</h2>
                    <div className="list-group">
                        {links.mesmaMateria.map((item) => (
                            <Link key={item.Id} to={questaoPath(item)} className="list-group-item list-group-item-action small">
                                <strong>{questaoLabel(item)}</strong> – {getQuestionSummary(item.campoQuestao, 120) || 'Questão com imagem.'}
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default QuestaoPublicaPage;
