import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { setLoading } from '../../../../services/redux/loadingSlice';
import provaApi from '../../../../services/apiServices/provaApi';
import publicQuestoesApi from '../../../../services/apiServices/publicQuestoesApi';
import Seo from '../../../../components/common/Seo/Seo';
import Pagination from '../../../../components/common/Pagination/Pagination';
import { filtrarMaterias, MATERIAS_PATH, quantidadeQuestoes, temaPath } from '../../../../utils/materias';

const TEMAS_VISIVEIS = 6;
const MATERIAS_POR_PAGINA = 10;

const MateriasPage = () => {
    const dispatch = useDispatch();
    const [materias, setMaterias] = useState(null);
    const [bancas, setBancas] = useState([]);
    const [banca, setBanca] = useState('');
    const [busca, setBusca] = useState('');
    const [abertas, setAbertas] = useState([]);
    const [page, setPage] = useState(1);

    useEffect(() => {
        const fetchBancas = async () => {
            try {
                const response = await provaApi.getAllBancas();
                setBancas(response.object || []);
            } catch {
                toast.error('Erro ao buscar as bancas.');
            }
        };
        fetchBancas();
    }, []);

    useEffect(() => {
        const fetchMaterias = async () => {
            dispatch(setLoading(true));
            try {
                const response = await publicQuestoesApi.getIncidenciaTemas({ bancas: banca || undefined });
                setMaterias(response.object?.materias || []);
            } catch {
                toast.error('Erro ao buscar as matérias.');
                setMaterias([]);
            } finally {
                dispatch(setLoading(false));
            }
        };
        fetchMaterias();
    }, [banca, dispatch]);

    const filtradas = filtrarMaterias(materias || [], busca);
    const totalPages = Math.ceil(filtradas.length / MATERIAS_POR_PAGINA);
    const paginadas = filtradas.slice((page - 1) * MATERIAS_POR_PAGINA, page * MATERIAS_POR_PAGINA);

    const handlePageChange = (newPage) => {
        if (newPage > 0 && newPage <= totalPages) {
            setPage(newPage);
            window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        }
    };

    const alternar = (materia) => setAbertas((previous) => previous.includes(materia) ? previous.filter((item) => item !== materia) : [...previous, materia]);

    return (
        <>
            <Seo title="Matérias e temas" description="Descubra o que estudar: matérias e temas que mais caem nas provas do ENEM, vestibulares e concursos, com material de estudo e questões por tema." canonicalPath={MATERIAS_PATH} />
            <div className="mb-4">
                <h1 className="h3 mb-1">Matérias e temas</h1>
                <p className="text-body-secondary mb-0">Os temas que mais caem nas provas, do mais cobrado para o menos cobrado. Escolha um tema para estudar o material e praticar as questões.</p>
            </div>

            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body row g-3">
                    <div className="col-md-8">
                        <label htmlFor="busca" className="form-label small">Buscar</label>
                        <input id="busca" type="search" className="form-control" placeholder="Matéria ou tema" value={busca} onChange={(event) => { setBusca(event.target.value); setPage(1); }} />
                    </div>
                    <div className="col-md-4">
                        <label htmlFor="banca" className="form-label small">Banca</label>
                        <select id="banca" className="form-select" value={banca} onChange={(event) => { setBanca(event.target.value); setPage(1); }}>
                            <option value="">Todas</option>
                            {bancas.map((item) => <option key={item} value={item}>{item}</option>)}
                        </select>
                    </div>
                </div>
            </div>

            <div className="d-grid gap-3">
                {paginadas.map((materia) => {
                    const todos = Boolean(busca) || abertas.includes(materia.materia);
                    const temas = todos ? materia.temas : materia.temas.slice(0, TEMAS_VISIVEIS);
                    return (
                        <section key={materia.materia} className="card border-0 shadow-sm">
                            <div className="card-body">
                                <div className="d-flex flex-wrap justify-content-between align-items-baseline gap-2 mb-3">
                                    <h2 className="h5 mb-0">{materia.materia}</h2>
                                    <span className="small text-body-secondary">{quantidadeQuestoes(materia.quantidade)} · {Math.round(materia.percentual)}% do total</span>
                                </div>
                                <div className="list-group list-group-flush">
                                    {temas.map((tema) => (
                                        <Link key={tema.codigoTema} to={temaPath({ ...tema, materia: materia.materia })} className="list-group-item list-group-item-action d-flex justify-content-between align-items-center gap-3 px-0">
                                            <span>{tema.tema}</span>
                                            <span className="small text-body-secondary text-nowrap">{quantidadeQuestoes(tema.quantidade)}</span>
                                        </Link>
                                    ))}
                                </div>
                                {!busca && materia.temas.length > TEMAS_VISIVEIS && (
                                    <button type="button" className="btn btn-link btn-sm px-0 mt-2" onClick={() => alternar(materia.materia)}>
                                        {todos ? 'Ver menos' : `Ver todos os ${materia.temas.length} temas`}
                                    </button>
                                )}
                            </div>
                        </section>
                    );
                })}
            </div>

            {totalPages > 1 && (
                <div className="d-flex justify-content-end mt-4">
                    <Pagination page={page} totalPages={totalPages} onPageChange={handlePageChange} />
                </div>
            )}

            {materias && filtradas.length === 0 && <p className="text-body-secondary">Nenhuma matéria encontrada.</p>}
        </>
    );
};

export default MateriasPage;
