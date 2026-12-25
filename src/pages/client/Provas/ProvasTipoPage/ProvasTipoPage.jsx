import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { setLoading } from '../../../../services/redux/loadingSlice';
import provaApi from '../../../../services/apiServices/provaApi';
import publicQuestoesApi from '../../../../services/apiServices/publicQuestoesApi';
import AbasExame from '../../../../components/client/AbasExame/AbasExame';
import Pagination from '../../../../components/common/Pagination/Pagination';
import Seo from '../../../../components/common/Seo/Seo';
import conteudoExames from '../../../../data/exames';
import { abaDoTipo, parametrosDaAba } from '../../../../utils/abasExame';
import { provaPath } from '../../../../utils/slug';
import { tipoDescription, tipoTitle } from '../../../../utils/seo';
import { DestaquesExame, EdicoesExame, FuncionamentoExame } from './ConteudoExame';

const QUANTITY = 20;

const ProvasTipoPage = ({ tipo }) => {
    const dispatch = useDispatch();
    const conteudo = conteudoExames[tipo.descricao];
    const [searchParams, setSearchParams] = useSearchParams();
    const aba = conteudo ? abaDoTipo(tipo.descricao, searchParams.get('aba')) : 'provas';
    const [items, setItems] = useState([]);
    const [materias, setMaterias] = useState([]);
    const [page, setPage] = useState(1);
    const [totalItens, setTotalItens] = useState(0);
    const totalPages = Math.ceil(totalItens / QUANTITY);

    useEffect(() => {
        const fetchMaterias = async () => {
            try {
                const response = await provaApi.getAllMaterias({ tipos: tipo.descricao });
                setMaterias(response.object || []);
            } catch {
                setMaterias([]);
            }
        };
        fetchMaterias();
    }, [tipo.descricao]);

    useEffect(() => {
        const fetchItems = async () => {
            dispatch(setLoading(true));
            try {
                const response = await publicQuestoesApi.getProvasPaginated({ page, quantity: QUANTITY, tipos: tipo.descricao });
                setItems(response.object || []);
                setTotalItens(response.total || 0);
            } catch {
                toast.error('Erro ao buscar as provas.');
            } finally {
                dispatch(setLoading(false));
            }
        };
        fetchItems();
    }, [page, tipo.descricao, dispatch]);

    const handleAbaChange = (novaAba) => {
        setSearchParams((previous) => parametrosDaAba(previous, novaAba));
    };

    const handlePageChange = (newPage) => {
        if (newPage > 0 && newPage <= totalPages) {
            setPage(newPage);
        }
    };

    return (
        <>
            <Seo title={tipoTitle(tipo)} description={tipoDescription(tipo)} />
            <Link to="/provas" className="link-secondary small d-inline-block mb-3">
                <i className="bi bi-arrow-left me-1" aria-hidden="true"></i>Tipos de prova
            </Link>
            <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
                <div>
                    <h1 className="h3 mb-1">{tipoTitle(tipo)}</h1>
                    <p className="text-body-secondary mb-0">{tipoDescription(tipo)}</p>
                </div>
                <Link to={`/provas?tipos=${encodeURIComponent(tipo.descricao)}`} className="btn btn-outline-secondary">Filtrar por banca</Link>
            </div>

            {conteudo && <DestaquesExame destaques={conteudo.destaques} />}

            {conteudo && <AbasExame tipo={tipo.descricao} aba={aba} onChange={handleAbaChange} />}

            <div hidden={aba !== 'provas'}>
                {materias.length > 0 && (
                    <div className="mb-4">
                        <h2 className="h6 mb-2">Questões por disciplina</h2>
                        <div className="d-flex flex-wrap gap-2">
                            {materias.map((materia) => (
                                <Link key={materia} to={`/questoes?${new URLSearchParams({ tipos: tipo.descricao, materias: materia })}`} className="badge rounded-pill question-badge text-decoration-none">{materia}</Link>
                            ))}
                        </div>
                    </div>
                )}

                <div className="list-group">
                    {items.map((item) => (
                        <Link key={item.Id} to={provaPath(item)} className="list-group-item list-group-item-action d-flex flex-wrap justify-content-between gap-2">
                            <span>{item.nomeProva}</span>
                            <span className="small text-body-secondary">{[item.banca, `${item.quantidadeQuestoesTotal || 0} questões`].filter(Boolean).join(' · ')}</span>
                        </Link>
                    ))}
                </div>

                {items.length === 0 && <p className="text-body-secondary">Nenhuma prova encontrada.</p>}

                {totalPages > 1 && (
                    <div className="d-flex justify-content-end mt-4">
                        <Pagination page={page} totalPages={totalPages} onPageChange={handlePageChange} />
                    </div>
                )}
            </div>

            {conteudo && <div hidden={aba !== 'edicoes'}><EdicoesExame conteudo={conteudo} /></div>}
            {conteudo && <div hidden={aba !== 'como-funciona'}><FuncionamentoExame conteudo={conteudo} /></div>}
        </>
    );
};

export default ProvasTipoPage;
