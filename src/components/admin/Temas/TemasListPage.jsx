import React, { useState, useEffect } from 'react';
import temasApi from '../../../services/apiServices/temasApi';
import materialTemasApi from '../../../services/apiServices/materialTemasApi';
import { setLoading } from '../../../services/redux/loadingSlice';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { slugify } from '../../../utils/slug';
import { buildTemaStatusPayload, isTemaAtivo, listMaterias } from './temaFields';

const TemasListPage = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [items, setItems] = useState([]);
    const [materiais, setMateriais] = useState({});
    const [materia, setMateria] = useState('');
    const [busca, setBusca] = useState('');
    const [refresh, setRefresh] = useState(0);

    useEffect(() => {
        const fetchItems = async () => {
            dispatch(setLoading(true));
            try {
                const [temasResponse, materiaisResponse] = await Promise.all([
                    temasApi.getAll({ somenteAtivos: false }),
                    materialTemasApi.getAll(),
                ]);
                if (!temasResponse.success) {
                    toast.error(temasResponse.message || 'Erro ao buscar os itens.');
                    return;
                }
                setItems(temasResponse.object || []);
                setMateriais(Object.fromEntries((materiaisResponse.object || []).map((material) => [material.codigoTema, material])));
            } catch {
                toast.error('Erro ao buscar os itens.');
            } finally {
                dispatch(setLoading(false));
            }
        };
        fetchItems();
    }, [dispatch, refresh]);

    const toggleStatus = async (item) => {
        dispatch(setLoading(true));
        try {
            const response = await temasApi.update(buildTemaStatusPayload(item));
            if (response.success) {
                toast.success(isTemaAtivo(item) ? 'Tema desativado!' : 'Tema ativado!');
                setRefresh(prev => prev + 1);
            } else {
                toast.error(response.message || 'Erro ao alterar o status.');
            }
        } catch {
            toast.error('Erro ao alterar o status.');
        } finally {
            dispatch(setLoading(false));
        }
    };

    const nomes = Object.fromEntries(items.map((item) => [item.codigo, item.nome]));
    const termo = slugify(busca);
    const filtrados = items.filter((item) => (!materia || item.materia === materia) && (!termo || slugify(item.nome).includes(termo)));

    return (
        <div className="container-fluid py-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <div>
                    <h1 className="h3 mb-1">Matérias e temas</h1>
                    <p className="text-body-secondary mb-0">Gerencie os temas de cada matéria e o material de estudo exibido aos alunos.</p>
                </div>
                <button type="button" className="btn btn-primary" onClick={() => navigate('novo')}>
                    <i className="bi bi-plus-lg me-2" aria-hidden="true"></i>
                    Novo
                </button>
            </div>

            <div className="card border-0 shadow-sm mb-3">
                <div className="card-body">
                    <div className="row g-3">
                        <div className="col-md-6">
                            <label htmlFor="filtroMateria" className="form-label">Matéria</label>
                            <select id="filtroMateria" className="form-select" value={materia} onChange={(event) => setMateria(event.target.value)}>
                                <option value="">Todas</option>
                                {listMaterias(items).map((item) => <option key={item} value={item}>{item}</option>)}
                            </select>
                        </div>
                        <div className="col-md-6">
                            <label htmlFor="filtroNome" className="form-label">Tema</label>
                            <input id="filtroNome" type="search" className="form-control" placeholder="Buscar pelo nome" value={busca} onChange={(event) => setBusca(event.target.value)} />
                        </div>
                    </div>
                </div>
            </div>

            <div className="card border-0 shadow-sm">
                <div className="card-body">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead>
                                <tr>
                                    <th scope="col">Id</th>
                                    <th scope="col">Matéria</th>
                                    <th scope="col">Tema</th>
                                    <th scope="col">Tema pai</th>
                                    <th scope="col">Material</th>
                                    <th scope="col">Status</th>
                                    <th scope="col" className="table-actions text-end">Ações</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtrados.map((item) => (
                                    <tr key={item.codigo}>
                                        <td data-label="Id">{item.codigo}</td>
                                        <td data-label="Matéria">{item.materia}</td>
                                        <td data-label="Tema">{item.nome}</td>
                                        <td data-label="Tema pai">{nomes[item.codigoTemaPai] || '-'}</td>
                                        <td data-label="Material">
                                            {materiais[item.codigo]
                                                ? <span className={`badge ${materiais[item.codigo].status === 'Publicado' ? 'text-bg-success' : 'text-bg-warning'}`}>{materiais[item.codigo].status}</span>
                                                : <span className="badge text-bg-secondary">Sem material</span>}
                                        </td>
                                        <td data-label="Status">
                                            <span className={`badge ${isTemaAtivo(item) ? 'text-bg-success' : 'text-bg-secondary'}`}>{isTemaAtivo(item) ? 'Ativo' : 'Inativo'}</span>
                                        </td>
                                        <td className="table-actions text-end">
                                            <div className="btn-group btn-group-sm" role="group" aria-label="Ações do registro">
                                                <button type="button" className="btn btn-outline-primary" title="Editar" aria-label="Editar" onClick={() => navigate(`${item.codigo}/editar`)}>
                                                    <i className="bi bi-pencil" aria-hidden="true"></i>
                                                </button>
                                                <button type="button" className="btn btn-outline-info" title="Material" aria-label="Material" onClick={() => navigate(`${item.codigo}/material`)}>
                                                    <i className="bi bi-file-earmark-richtext" aria-hidden="true"></i>
                                                </button>
                                                <button type="button" className={`btn ${isTemaAtivo(item) ? 'btn-outline-warning' : 'btn-outline-success'}`} title={isTemaAtivo(item) ? 'Desativar' : 'Ativar'} aria-label={isTemaAtivo(item) ? 'Desativar' : 'Ativar'} onClick={() => toggleStatus(item)}>
                                                    <i className={`bi ${isTemaAtivo(item) ? 'bi-toggle-on' : 'bi-toggle-off'}`} aria-hidden="true"></i>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
                <div className="card-footer bg-body border-0">
                    <small className="text-body-secondary">Total de itens: {filtrados.length}</small>
                </div>
            </div>
        </div>
    );
};

export default TemasListPage;
