import React, { useState, useEffect } from 'react';
import projetosApi from '../../../services/apiServices/projetosApi';
import { setLoading } from '../../../services/redux/loadingSlice';
import { useDispatch } from 'react-redux';
import ConfirmModal from '../../common/Modals/ConfirmModal/ConfirmModal';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { buildStatusPayload, isProjetoAtivo } from './projetoFields';

const ProjetosListPage = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [items, setItems] = useState([]);
    const [itemToDelete, setItemToDelete] = useState(null);
    const [refresh, setRefresh] = useState(0);

    useEffect(() => {
        const fetchItems = async () => {
            dispatch(setLoading(true));
            try {
                const response = await projetosApi.getAll();
                if (!response.success) {
                    toast.error(response.message || 'Erro ao buscar os itens.');
                    return;
                }
                setItems(response.object || []);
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
            const response = await projetosApi.update(buildStatusPayload(item));
            if (response.success) {
                toast.success(isProjetoAtivo(item) ? 'Projeto desativado!' : 'Projeto ativado!');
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

    const deleteItem = async (item) => {
        setItemToDelete(null);
        dispatch(setLoading(true));
        try {
            const response = await projetosApi.delete(item.codigo);
            if (response.success && response.object) {
                toast.info('Deletado com sucesso!');
                setRefresh(prev => prev + 1);
            } else {
                toast.error('Erro ao deletar');
            }
        } catch {
            toast.error('Erro ao deletar');
        } finally {
            dispatch(setLoading(false));
        }
    };

    return (
        <div className="container-fluid py-4">
            <ConfirmModal isOpen={Boolean(itemToDelete)} title="Excluir projeto" message={`Deseja excluir o projeto #${itemToDelete?.codigo} (${itemToDelete?.nome})? O token dele deixará de funcionar.`} confirmData={itemToDelete} onYes={deleteItem} onNo={() => setItemToDelete(null)} />
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <div>
                    <h1 className="h3 mb-1">Projetos</h1>
                    <p className="text-body-secondary mb-0">Gerencie os projetos que consultam as rotas públicas com token e origin.</p>
                </div>
                <button type="button" className="btn btn-primary" onClick={() => navigate('novo')}>
                    <i className="bi bi-plus-lg me-2" aria-hidden="true"></i>
                    Novo
                </button>
            </div>

            <div className="card border-0 shadow-sm">
                <div className="card-body">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead>
                                <tr>
                                    <th scope="col">Id</th>
                                    <th scope="col">Nome</th>
                                    <th scope="col">Origin</th>
                                    <th scope="col">Status</th>
                                    <th scope="col">Criado em</th>
                                    <th scope="col" className="table-actions text-end">Ações</th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.map((item) => (
                                    <tr key={item.codigo}>
                                        <td data-label="Id">{item.codigo}</td>
                                        <td data-label="Nome">{item.nome}</td>
                                        <td data-label="Origin" className="text-break">{item.origin}</td>
                                        <td data-label="Status">
                                            <span className={`badge ${isProjetoAtivo(item) ? 'text-bg-success' : 'text-bg-secondary'}`}>{isProjetoAtivo(item) ? 'Ativo' : 'Inativo'}</span>
                                        </td>
                                        <td data-label="Criado em">{item.created ? new Date(item.created).toLocaleDateString('pt-BR') : ''}</td>
                                        <td className="table-actions text-end">
                                            <div className="btn-group btn-group-sm" role="group" aria-label="Ações do registro">
                                                <button type="button" className="btn btn-outline-primary" title="Editar" aria-label="Editar" onClick={() => navigate(`${item.codigo}/editar`)}>
                                                    <i className="bi bi-pencil" aria-hidden="true"></i>
                                                </button>
                                                <button type="button" className={`btn ${isProjetoAtivo(item) ? 'btn-outline-warning' : 'btn-outline-success'}`} title={isProjetoAtivo(item) ? 'Desativar' : 'Ativar'} aria-label={isProjetoAtivo(item) ? 'Desativar' : 'Ativar'} onClick={() => toggleStatus(item)}>
                                                    <i className={`bi ${isProjetoAtivo(item) ? 'bi-toggle-on' : 'bi-toggle-off'}`} aria-hidden="true"></i>
                                                </button>
                                                <button type="button" className="btn btn-outline-danger" title="Excluir" aria-label="Excluir" onClick={() => setItemToDelete(item)}>
                                                    <i className="bi bi-trash" aria-hidden="true"></i>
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
                    <small className="text-body-secondary">Total de itens: {items.length}</small>
                </div>
            </div>
        </div>
    );
};

export default ProjetosListPage;
