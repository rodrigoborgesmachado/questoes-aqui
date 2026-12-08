import React, { useState, useEffect } from 'react';
import usuariosApi from '../../../../services/apiServices/usuariosApi';
import { setLoading } from '../../../../services/redux/loadingSlice';
import { useDispatch, useSelector } from 'react-redux';
import { selectUserCode } from '../../../../services/redux/authSlice';
import configService from '../../../../services/configService';
import Pagination from '../../../../components/common/Pagination/Pagination';
import { toast } from 'react-toastify';
import { putDateOnPattern, putDateOnPatternOnlyDate } from '../../../../utils/functions';
import { simNao } from '../../../../utils/assinatura';
import FilterComponent from '../../../../components/admin/FilterComponent/FilterComponent';
import BaseModal from '../../../../components/common/Modals/BaseModal/BaseModal';
import ConfirmModal from '../../../../components/common/Modals/ConfirmModal/ConfirmModal';
import { activeLabel, canUpdateActive, isActive } from '../../../../components/admin/UsuarioAtivo/usuarioAtivoUtils';

const UsuariosListPage = () => {
    const dispatch = useDispatch();
    const userCode = useSelector(selectUserCode);
    const [items, setItems] = useState([]);
    const [selected, setSelected] = useState(null);
    const [itemToUpdateAdmin, setItemToUpdateAdmin] = useState(null);
    const [itemToUpdateActive, setItemToUpdateActive] = useState(null);
    const [reload, setReload] = useState(0);
    const [page, setPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const [totalItens, setTotalItens] = useState(0);
    const quantity = configService.getDefaultNumberOfItemsTable();
    const totalPages = Math.ceil(totalItens / quantity);

    useEffect(() => {
        const fetchItems = async () => {
            dispatch(setLoading(true));
            try {
                const response = await usuariosApi.getPaginated({ page, quantity, email: searchTerm || undefined });
                setItems(response.object || []);
                setTotalItens(response.total || 0);
            } catch {
                toast.error('Erro ao buscar os itens.');
            } finally {
                dispatch(setLoading(false));
            }
        };
        fetchItems();
    }, [page, quantity, searchTerm, reload, dispatch]);

    const handlePageChange = (newPage) => {
        if (newPage > 0 && newPage <= totalPages) {
            setPage(newPage);
        }
    };

    const search = ({ term } = {}) => {
        setSearchTerm(term);
        setPage(1);
    };

    const resendEmail = async (email) => {
        dispatch(setLoading(true));
        try {
            const response = await usuariosApi.resendConfirmationEmail(email);
            if (response.success) {
                toast.success('Email reenviado!');
            } else {
                toast.warn('Não foi possível reenviar o email.');
            }
        } catch {
            toast.warn('Não foi possível reenviar o email.');
        } finally {
            dispatch(setLoading(false));
        }
    };

    const updateAdmin = async (item) => {
        setItemToUpdateAdmin(null);
        dispatch(setLoading(true));
        try {
            const response = await usuariosApi.updateAdmin(item.Id, !isAdmin(item));
            if (response.success) {
                toast.success('Perfil atualizado!');
                setReload((value) => value + 1);
            } else {
                toast.warn('Não foi possível atualizar o perfil.');
            }
        } catch {
            toast.warn('Não foi possível atualizar o perfil.');
        } finally {
            dispatch(setLoading(false));
        }
    };

    const updateActive = async (item) => {
        setItemToUpdateActive(null);
        dispatch(setLoading(true));
        try {
            const response = await usuariosApi.updateActive(item.Id, !isActive(item));
            if (response.success) {
                toast.success(isActive(item) ? 'Usuário desativado!' : 'Usuário ativado!');
                setReload((value) => value + 1);
            } else {
                toast.warn('Não foi possível atualizar o usuário.');
            }
        } catch {
            toast.warn('Não foi possível atualizar o usuário.');
        } finally {
            dispatch(setLoading(false));
        }
    };

    const openUpdateAdmin = (item) => {
        setSelected(null);
        setItemToUpdateAdmin(item);
    };

    const isVerified = (item) => `${item.isVerified}` === '1';
    const isAdmin = (item) => `${item.admin}` === '1';
    const canUpdateAdmin = (item) => !isAdmin(item) || `${item.Id}` !== `${userCode}`;
    const adminLabel = (item) => (isAdmin(item) ? 'Remover admin' : 'Tornar admin');

    return (
        <div className="container-fluid py-4">
            <BaseModal isOpen={Boolean(selected)} title="Usuário" onClose={() => setSelected(null)} footer={selected && canUpdateAdmin(selected) && (
                <button type="button" className="btn btn-outline-primary" onClick={() => openUpdateAdmin(selected)}>{adminLabel(selected)}</button>
            )}>
                {selected && (
                    <dl className="row mb-0">
                        <dt className="col-sm-4 text-body-secondary">Id</dt>
                        <dd className="col-sm-8">{selected.Id}</dd>
                        <dt className="col-sm-4 text-body-secondary">Login</dt>
                        <dd className="col-sm-8">{selected.login ?? '-'}</dd>
                        <dt className="col-sm-4 text-body-secondary">Nome</dt>
                        <dd className="col-sm-8">{selected.nome ?? '-'}</dd>
                        <dt className="col-sm-4 text-body-secondary">Email</dt>
                        <dd className="col-sm-8">{selected.email ?? '-'}</dd>
                        <dt className="col-sm-4 text-body-secondary">Data de nascimento</dt>
                        <dd className="col-sm-8">{selected.dataNascimento ?? '-'}</dd>
                        <dt className="col-sm-4 text-body-secondary">Verificado</dt>
                        <dd className="col-sm-8">{isVerified(selected) ? 'Sim' : 'Não'}</dd>
                        <dt className="col-sm-4 text-body-secondary">Ativo</dt>
                        <dd className="col-sm-8">{isActive(selected) ? 'Sim' : 'Não'}</dd>
                        <dt className="col-sm-4 text-body-secondary">Premium</dt>
                        <dd className="col-sm-8">{simNao(selected.premium)}</dd>
                        <dt className="col-sm-4 text-body-secondary">Plano</dt>
                        <dd className="col-sm-8">{selected.plano ?? '-'}</dd>
                        <dt className="col-sm-4 text-body-secondary">Vencimento</dt>
                        <dd className="col-sm-8">{putDateOnPatternOnlyDate(selected.vencimento) || '-'}</dd>
                        <dt className="col-sm-4 text-body-secondary">Renovação automática</dt>
                        <dd className="col-sm-8">{simNao(selected.renovacaoAutomatica)}</dd>
                        <dt className="col-sm-4 text-body-secondary">Perfil</dt>
                        <dd className="col-sm-8">{selected.tipoPerfil?.descricao ?? '-'}</dd>
                        <dt className="col-sm-4 text-body-secondary">Instituição</dt>
                        <dd className="col-sm-8">{selected.instituicao ?? '-'}</dd>
                        <dt className="col-sm-4 text-body-secondary">Criado</dt>
                        <dd className="col-sm-8">{putDateOnPattern(selected.created) || '-'}</dd>
                        <dt className="col-sm-4 text-body-secondary">Atualizado</dt>
                        <dd className="col-sm-8">{putDateOnPattern(selected.updated) || '-'}</dd>
                    </dl>
                )}
            </BaseModal>
            <ConfirmModal isOpen={Boolean(itemToUpdateAdmin)} title={itemToUpdateAdmin ? adminLabel(itemToUpdateAdmin) : ''} message={itemToUpdateAdmin ? `Deseja ${isAdmin(itemToUpdateAdmin) ? 'remover o acesso de admin de' : 'tornar admin o usuário'} ${itemToUpdateAdmin.nome}?` : ''} confirmData={itemToUpdateAdmin} onYes={updateAdmin} onNo={() => setItemToUpdateAdmin(null)} />
            <ConfirmModal isOpen={Boolean(itemToUpdateActive)} title={itemToUpdateActive ? activeLabel(itemToUpdateActive) : ''} message={itemToUpdateActive ? `Deseja ${isActive(itemToUpdateActive) ? 'desativar' : 'ativar'} o usuário ${itemToUpdateActive.nome}?` : ''} confirmData={itemToUpdateActive} onYes={updateActive} onNo={() => setItemToUpdateActive(null)} />
            <div className="mb-4">
                <h1 className="h3 mb-1">Usuários</h1>
                <p className="text-body-secondary mb-0">Usuários cadastrados no Questões Aqui.</p>
            </div>

            <div className="card border-0 shadow-sm">
                <div className="card-body">
                    <FilterComponent placeHolder="Email" showTermFilter={true} submitFilter={search} />
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead>
                                <tr>
                                    <th scope="col">Id</th>
                                    <th scope="col">Nome</th>
                                    <th scope="col">Email</th>
                                    <th scope="col">Perfil</th>
                                    <th scope="col">Criado</th>
                                    <th scope="col">Verificado</th>
                                    <th scope="col">Ativo</th>
                                    <th scope="col">Premium</th>
                                    <th scope="col" className="table-actions text-end">Ações</th>
                                </tr>
                            </thead>
                            <tbody>
                                {items.map((item) => (
                                    <tr key={item.Id}>
                                        <td data-label="Id">{item.Id}</td>
                                        <td data-label="Nome">{item.nome}</td>
                                        <td data-label="Email">{item.email}</td>
                                        <td data-label="Perfil">{item.tipoPerfil?.descricao}</td>
                                        <td data-label="Criado">{putDateOnPattern(item.created)}</td>
                                        <td data-label="Verificado">
                                            <span className={`badge ${isVerified(item) ? 'text-bg-success' : 'text-bg-secondary'}`}>
                                                {isVerified(item) ? 'Sim' : 'Não'}
                                            </span>
                                        </td>
                                        <td data-label="Ativo">
                                            <span className={`badge ${isActive(item) ? 'text-bg-success' : 'text-bg-danger'}`}>
                                                {isActive(item) ? 'Sim' : 'Não'}
                                            </span>
                                        </td>
                                        <td data-label="Premium">
                                            <span className={`badge ${item.premium ? 'text-bg-success' : 'text-bg-secondary'}`}>
                                                {simNao(item.premium)}
                                            </span>
                                        </td>
                                        <td className="table-actions text-end">
                                            <div className="btn-group btn-group-sm" role="group" aria-label="Ações do registro">
                                                {!isVerified(item) && (
                                                    <button type="button" className="btn btn-outline-primary" title="Reenviar email de confirmação" aria-label="Reenviar email de confirmação" onClick={() => resendEmail(item.email)}>
                                                        <i className="bi bi-envelope" aria-hidden="true"></i>
                                                    </button>
                                                )}
                                                {canUpdateAdmin(item) && (
                                                    <button type="button" className="btn btn-outline-primary" title={adminLabel(item)} aria-label={adminLabel(item)} onClick={() => openUpdateAdmin(item)}>
                                                        <i className={`bi ${isAdmin(item) ? 'bi-person-dash' : 'bi-person-gear'}`} aria-hidden="true"></i>
                                                    </button>
                                                )}
                                                {canUpdateActive(item, userCode) && (
                                                    <button type="button" className={`btn ${isActive(item) ? 'btn-outline-danger' : 'btn-outline-success'}`} title={activeLabel(item)} aria-label={activeLabel(item)} onClick={() => setItemToUpdateActive(item)}>
                                                        <i className={`bi ${isActive(item) ? 'bi-person-slash' : 'bi-person-check'}`} aria-hidden="true"></i>
                                                    </button>
                                                )}
                                                <button type="button" className="btn btn-outline-secondary" title="Visualizar" aria-label="Visualizar" onClick={() => setSelected(item)}>
                                                    <i className="bi bi-eye" aria-hidden="true"></i>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
                <div className="card-footer bg-body border-0 d-flex flex-wrap justify-content-between align-items-center gap-3">
                    <small className="text-body-secondary">Total de itens: {totalItens}</small>
                    <Pagination page={page} totalPages={totalPages} onPageChange={handlePageChange} />
                </div>
            </div>
        </div>
    );
};

export default UsuariosListPage;
