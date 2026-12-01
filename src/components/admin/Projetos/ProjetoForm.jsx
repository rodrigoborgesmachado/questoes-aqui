import React, { useState, useEffect } from 'react';
import projetosApi from '../../../services/apiServices/projetosApi';
import { setLoading } from '../../../services/redux/loadingSlice';
import { useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import ConfirmModal from '../../common/Modals/ConfirmModal/ConfirmModal';
import { buildProjetoPayload, createEmptyProjeto, MAX_PROJETO_DESCRICAO, MAX_PROJETO_NOME, toProjetoForm, validateProjeto } from './projetoFields';

const ProjetoForm = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditing = Boolean(id);
    const [original, setOriginal] = useState({});
    const [formData, setFormData] = useState(createEmptyProjeto());
    const [confirmToken, setConfirmToken] = useState(false);

    useEffect(() => {
        if (!isEditing) {
            return;
        }

        const fetchItem = async () => {
            dispatch(setLoading(true));
            try {
                const response = await projetosApi.getById(id);
                if (!response.success || !response.object) {
                    toast.error('Erro ao buscar o item.');
                    return;
                }
                setOriginal(response.object);
                setFormData(toProjetoForm(response.object));
            } catch {
                toast.error('Erro ao buscar o item.');
            } finally {
                dispatch(setLoading(false));
            }
        };

        fetchItem();
    }, [id, dispatch, isEditing]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((previous) => ({ ...previous, [name]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        const error = validateProjeto(formData);
        if (error) {
            toast.warn(error);
            return;
        }

        dispatch(setLoading(true));
        try {
            const payload = buildProjetoPayload(formData, original);
            const response = isEditing ? await projetosApi.update(payload) : await projetosApi.create(payload);
            if (response.success) {
                toast.success(isEditing ? 'Atualizado com sucesso!' : 'Criado com sucesso! Copie o token do projeto.');
                navigate(isEditing ? '/projetos' : `/projetos/${response.object.codigo}/editar`);
            } else {
                toast.warn(response.message || 'Erro ao salvar o item.');
            }
        } catch {
            toast.error('Erro ao salvar o item.');
        } finally {
            dispatch(setLoading(false));
        }
    };

    const gerarToken = async () => {
        setConfirmToken(false);
        dispatch(setLoading(true));
        try {
            const response = await projetosApi.gerarToken(id);
            if (response.success && response.object) {
                setOriginal(response.object);
                toast.success('Novo token gerado! O anterior deixou de funcionar.');
            } else {
                toast.error(response.message || 'Erro ao gerar o token.');
            }
        } catch {
            toast.error('Erro ao gerar o token.');
        } finally {
            dispatch(setLoading(false));
        }
    };

    const copiarToken = async () => {
        try {
            await navigator.clipboard.writeText(original.token);
            toast.info('Token copiado!');
        } catch {
            toast.error('Não foi possível copiar o token.');
        }
    };

    return (
        <div className="container-fluid py-4">
            <ConfirmModal isOpen={confirmToken} title="Gerar novo token" message="Ao gerar um novo token, o atual deixa de funcionar imediatamente. Deseja continuar?" confirmData={true} onYes={gerarToken} onNo={() => setConfirmToken(false)} />
            <div className="card border-0 shadow-sm">
                <div className="card-header bg-body">
                    <h1 className="h4 mb-0">{isEditing ? `Editar Projeto #${id}` : 'Novo Projeto'}</h1>
                </div>
                <div className="card-body">
                    <form onSubmit={handleSubmit}>
                        <div className="row g-3">
                            <div className="col-md-6">
                                <label htmlFor="nome" className="form-label">Nome</label>
                                <input id="nome" name="nome" type="text" className="form-control" value={formData.nome} onChange={handleChange} maxLength={MAX_PROJETO_NOME} required />
                            </div>
                            <div className="col-md-6">
                                <label htmlFor="origin" className="form-label">Origin</label>
                                <input id="origin" name="origin" type="url" className="form-control" placeholder="https://meusite.com.br" value={formData.origin} onChange={handleChange} required />
                                <div className="form-text">Endereço do site que fará as chamadas (protocolo, domínio e porta).</div>
                            </div>
                            <div className="col-12">
                                <label htmlFor="descricao" className="form-label">Descrição</label>
                                <textarea id="descricao" name="descricao" className="form-control" rows={3} value={formData.descricao} onChange={handleChange} maxLength={MAX_PROJETO_DESCRICAO} />
                            </div>
                            {isEditing && original.token && (
                                <div className="col-12">
                                    <label htmlFor="token" className="form-label">Token</label>
                                    <div className="input-group">
                                        <input id="token" type="text" className="form-control font-monospace" value={original.token} readOnly />
                                        <button type="button" className="btn btn-outline-secondary" title="Copiar token" aria-label="Copiar token" onClick={copiarToken}>
                                            <i className="bi bi-clipboard" aria-hidden="true"></i>
                                        </button>
                                        <button type="button" className="btn btn-outline-warning" onClick={() => setConfirmToken(true)}>
                                            <i className="bi bi-arrow-repeat me-2" aria-hidden="true"></i>
                                            Gerar novo token
                                        </button>
                                    </div>
                                    <div className="form-text">Envie no header X-Project-Token das chamadas às rotas públicas.</div>
                                </div>
                            )}
                        </div>
                        <div className="d-flex flex-wrap justify-content-end gap-2 mt-4">
                            <button type="button" className="btn btn-outline-secondary" onClick={() => navigate('/projetos')}>
                                Cancelar
                            </button>
                            <button type="submit" className="btn btn-primary">
                                <i className="bi bi-check-lg me-2" aria-hidden="true"></i>
                                Salvar
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ProjetoForm;
