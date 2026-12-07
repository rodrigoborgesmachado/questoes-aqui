import React, { useState, useEffect } from 'react';
import temasApi from '../../../services/apiServices/temasApi';
import { setLoading } from '../../../services/redux/loadingSlice';
import { useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { buildTemaPayload, createEmptyTema, listMaterias, MAX_TEMA_MATERIA, MAX_TEMA_NOME, temasPai, toTemaForm, validateTema } from './temaFields';

const TemaForm = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditing = Boolean(id);
    const [original, setOriginal] = useState({});
    const [temas, setTemas] = useState([]);
    const [formData, setFormData] = useState(createEmptyTema());

    useEffect(() => {
        const fetchItem = async () => {
            dispatch(setLoading(true));
            try {
                const response = await temasApi.getAll({ somenteAtivos: false });
                setTemas(response.object || []);
                if (!isEditing) {
                    return;
                }
                const item = (response.object || []).find((tema) => `${tema.codigo}` === id);
                if (!item) {
                    toast.error('Erro ao buscar o item.');
                    return;
                }
                setOriginal(item);
                setFormData(toTemaForm(item));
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
        setFormData((previous) => ({ ...previous, [name]: value, ...(name === 'materia' && { codigoTemaPai: '' }) }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        const error = validateTema(formData);
        if (error) {
            toast.warn(error);
            return;
        }

        dispatch(setLoading(true));
        try {
            const payload = buildTemaPayload(formData, original);
            const response = isEditing ? await temasApi.update(payload) : await temasApi.create(payload);
            if (response.success) {
                toast.success(isEditing ? 'Atualizado com sucesso!' : 'Criado com sucesso!');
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

    return (
        <div className="container-fluid py-4">
            <div className="card border-0 shadow-sm">
                <div className="card-header bg-body">
                    <h1 className="h4 mb-0">{isEditing ? `Editar Tema #${id}` : 'Novo Tema'}</h1>
                </div>
                <div className="card-body">
                    <form onSubmit={handleSubmit}>
                        <div className="row g-3">
                            <div className="col-md-6">
                                <label htmlFor="materia" className="form-label">Matéria</label>
                                <input id="materia" name="materia" type="text" className="form-control" list="materias" value={formData.materia} onChange={handleChange} maxLength={MAX_TEMA_MATERIA} required />
                                <datalist id="materias">
                                    {listMaterias(temas).map((item) => <option key={item} value={item} />)}
                                </datalist>
                            </div>
                            <div className="col-md-6">
                                <label htmlFor="nome" className="form-label">Nome</label>
                                <input id="nome" name="nome" type="text" className="form-control" value={formData.nome} onChange={handleChange} maxLength={MAX_TEMA_NOME} required />
                            </div>
                            <div className="col-md-6">
                                <label htmlFor="codigoTemaPai" className="form-label">Tema pai</label>
                                <select id="codigoTemaPai" name="codigoTemaPai" className="form-select" value={formData.codigoTemaPai} onChange={handleChange}>
                                    <option value="">Nenhum</option>
                                    {temasPai(temas, formData.materia, id).map((tema) => <option key={tema.codigo} value={tema.codigo}>{tema.nome}</option>)}
                                </select>
                                <div className="form-text">Use para organizar subtemas dentro da mesma matéria.</div>
                            </div>
                        </div>
                        <div className="d-flex flex-wrap justify-content-end gap-2 mt-4">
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

export default TemaForm;
