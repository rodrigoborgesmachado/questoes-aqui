import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { setLoading } from '../../../../services/redux/loadingSlice';
import aulasApi from '../../../../services/apiServices/aulasApi';
import Seo from '../../../../components/common/Seo/Seo';
import PremiumConvite from '../../../../components/client/Assinatura/PremiumConvite';
import MaterialConteudo from '../../../../components/client/MaterialConteudo/MaterialConteudo';
import { aulasPath, marcarAulaVista, videoEmbedUrl } from '../../../../utils/aulas';
import { codigoBloqueio, PREMIUM_REQUIRED } from '../../../../utils/assinatura';

const AulaPage = () => {
    const { provaId, temaId } = useParams();
    const dispatch = useDispatch();
    const [aula, setAula] = useState(null);
    const [bloqueada, setBloqueada] = useState(false);
    const [carregada, setCarregada] = useState(false);

    useEffect(() => {
        const fetchAula = async () => {
            dispatch(setLoading(true));
            try {
                const response = await aulasApi.getAula(provaId, temaId);
                setAula(response.object || null);
                if (response.object) {
                    marcarAulaVista(localStorage, provaId, temaId);
                }
            } catch (error) {
                if (codigoBloqueio(error) === PREMIUM_REQUIRED) {
                    setBloqueada(true);
                } else {
                    toast.error('Erro ao buscar a aula.');
                }
            } finally {
                setCarregada(true);
                dispatch(setLoading(false));
            }
        };
        fetchAula();
    }, [provaId, temaId, dispatch]);

    const video = aula?.videoUrl ? videoEmbedUrl(aula.videoUrl) : null;

    return (
        <>
            <Seo title={aula ? aula.titulo || aula.tema : 'Aula'} />
            <Link to={aulasPath(provaId)} className="link-secondary small d-inline-block mb-3">
                <i className="bi bi-arrow-left me-1" aria-hidden="true"></i>Aulas da prova
            </Link>

            {bloqueada && (
                <div className="card border-0 shadow-sm">
                    <div className="card-body py-5">
                        <PremiumConvite motivo="aula" />
                    </div>
                </div>
            )}

            {carregada && !bloqueada && !aula && <p className="text-body-secondary">Aula não encontrada.</p>}

            {aula && (
                <>
                    <div className="card border-0 shadow-sm mb-4">
                        <div className="card-body">
                            <p className="small text-body-secondary mb-1">{aula.materia} · {aula.tema}</p>
                            <h1 className="h4 mb-2">{aula.titulo || aula.tema}</h1>
                            {aula.resumo && <p className="mb-0">{aula.resumo}</p>}
                        </div>
                    </div>

                    {video && (
                        <div className="ratio ratio-16x9 mb-4">
                            <iframe src={video} title={`Vídeo: ${aula.titulo || aula.tema}`} allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe>
                        </div>
                    )}
                    {aula.videoUrl && !video && (
                        <a href={aula.videoUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline-primary mb-4">
                            <i className="bi bi-play-circle me-1" aria-hidden="true"></i>Assistir ao vídeo
                        </a>
                    )}

                    <div className="card border-0 shadow-sm mb-4">
                        <div className="card-body">
                            {aula.conteudo
                                ? <MaterialConteudo conteudo={aula.conteudo} />
                                : <p className="text-body-secondary mb-0">O material desta aula está em preparação. Enquanto isso, pratique com as questões da prova sobre o tema.</p>}
                        </div>
                    </div>

                    <h2 className="h5 mb-3">Pratique este tema</h2>
                    <div className="d-flex flex-wrap gap-2">
                        {aula.questoes.map((questao) => (
                            <Link key={questao.codigo} to={`/praticar?id=${questao.codigo}`} className="btn btn-outline-primary btn-sm" title={questao.assunto || undefined}>
                                Questão {questao.numeroQuestao}
                            </Link>
                        ))}
                    </div>
                    {aula.questoes.length === 0 && <p className="text-body-secondary">Nenhuma questão desta prova sobre o tema.</p>}
                </>
            )}
        </>
    );
};

export default AulaPage;
