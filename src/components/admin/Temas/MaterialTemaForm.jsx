import React, { useState, useEffect } from 'react';
import temasApi from '../../../services/apiServices/temasApi';
import materialTemasApi from '../../../services/apiServices/materialTemasApi';
import { setLoading } from '../../../services/redux/loadingSlice';
import { useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import ConfirmModal from '../../common/Modals/ConfirmModal/ConfirmModal';
import { buildMaterialPayload, createEmptyMaterial, MAX_MATERIAL_RESUMO, MAX_MATERIAL_TITULO, MAX_MATERIAL_VIDEO, STATUS_MATERIAL, toMaterialForm, validateMaterial } from './temaFields';

const MaterialTemaForm = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { id } = useParams();
    const [tema, setTema] = useState(null);
    const [original, setOriginal] = useState(null);
    const [formData, setFormData] = useState(createEmptyMaterial());
    const [confirmDelete, setConfirmDelete] = useState(false);

    useEffect(() => {
        const fetchItem = async () => {
            dispatch(setLoading(true));
            try {
                const [temaResponse, materialResponse] = await Promise.all([
                    temasApi.getById(id),
                    materialTemasApi.getAll({ codigoTema: id }),
                ]);
                setTema(temaResponse.object || null);
                const material = materialResponse.object?.[0] || null;
                setOriginal(material);
                setFormData(material ? toMaterialForm(material) : { ...createEmptyMaterial(), titulo: temaResponse.object?.nome ?? '' });
            } catch {
                toast.error('Erro ao buscar o item.');
            } finally {
                dispatch(setLoading(false));
            }
        };

        fetchItem();
    }, [id, dispatch]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((previous) => ({ ...previous, [name]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        const error = validateMaterial(formData);
        if (error) {
            toast.warn(error);
            return;
        }

        dispatch(setLoading(true));
        try {
            const payload = buildMaterialPayload(formData, id, original ?? {});
            const response = original ? await materialTemasApi.update(payload) : await materialTemasApi.create(payload);
            if (response.success) {
                toast.success(original ? 'Atualizado com sucesso!' : 'Criado com sucesso!');
                navigate('/temas');
            } else {
                toast.warn(response.message || 'Erro ao salvar o item.');
            }
        } catch {
            toast.error('Erro ao salvar o item.');
        } finally {
            dispatch(setLoading(false));
        }
    };

    const deleteItem = async () => {
        setConfirmDelete(false);
        dispatch(setLoading(true));
        try {
            const response = await materialTemasApi.delete(original.codigo);
            if (response.success && response.object) {
                toast.info('Deletado com sucesso!');
                navigate('/temas');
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
            <ConfirmModal isOpen={confirmDelete} title="Excluir material" message={`Deseja excluir o material do tema ${tema?.nome ?? ''}?`} confirmData={true} onYes={deleteItem} onNo={() => setConfirmDelete(false)} />
            <div className="card border-0 shadow-sm">
                <div className="card-header bg-body">
                    <h1 className="h4 mb-0">Material do tema {tema ? `${tema.materia} · ${tema.nome}` : `#${id}`}</h1>
                </div>
                <div className="card-body">
                    <form onSubmit={handleSubmit}>
                        <div className="row g-3">
                            <div className="col-md-8">
                                <label htmlFor="titulo" className="form-label">Título</label>
                                <input id="titulo" name="titulo" type="text" className="form-control" value={formData.titulo} onChange={handleChange} maxLength={MAX_MATERIAL_TITULO} required />
                            </div>
                            <div className="col-md-4">
                                <label htmlFor="status" className="form-label">Status</label>
                                <select id="status" name="status" className="form-select" value={formData.status} onChange={handleChange}>
                                    {STATUS_MATERIAL.map((status) => <option key={status} value={status}>{status}</option>)}
                                </select>
                            </div>
                            <div className="col-12">
                                <label htmlFor="resumo" className="form-label">Resumo</label>
                                <textarea id="resumo" name="resumo" className="form-control" rows={3} value={formData.resumo} onChange={handleChange} maxLength={MAX_MATERIAL_RESUMO} />
                                <div className="form-text">Exibido livremente aos alunos; o conteúdo completo é Premium.</div>
                            </div>
                            <div className="col-12">
                                <label htmlFor="conteudo" className="form-label">Conteúdo (HTML)</label>
                                <textarea id="conteudo" name="conteudo" className="form-control font-monospace" rows={14} value={formData.conteudo} onChange={handleChange} required />
                            </div>
                            <div className="col-12">
                                <label htmlFor="videoUrl" className="form-label">Vídeo</label>
                                <input id="videoUrl" name="videoUrl" type="url" className="form-control" placeholder="https://www.youtube.com/watch?v=..." value={formData.videoUrl} onChange={handleChange} maxLength={MAX_MATERIAL_VIDEO} />
                            </div>
                        </div>
                        <div className="d-flex flex-wrap justify-content-end gap-2 mt-4">
                            {original && (
                                <button type="button" className="btn btn-outline-danger me-auto" onClick={() => setConfirmDelete(true)}>
                                    <i className="bi bi-trash me-2" aria-hidden="true"></i>
                                    Excluir
                                </button>
                            )}
                            <button type="button" className="btn btn-outline-secondary" onClick={() => navigate('/temas')}>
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

export default MaterialTemaForm;
