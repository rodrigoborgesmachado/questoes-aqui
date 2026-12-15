import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import provasEnemApi from '../../../services/apiServices/provasEnemApi';
import ConfirmModal from '../../common/Modals/ConfirmModal/ConfirmModal';

const emptyForm = { ano: '', dia: '1', aplicacao: 'Regular', linguaEstrangeira: '', corCadernoBase: '', numeroCadernoBase: '' };

const linguas = { Ingles: 'Inglês', Espanhol: 'Espanhol', Ambas: 'Inglês e espanhol' };

const readAsText = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file, 'ISO-8859-1');
});

const ProvaEnemForm = ({ codigoProva }) => {
    const [isEnem, setIsEnem] = useState(false);
    const [formData, setFormData] = useState(emptyForm);
    const [posicoes, setPosicoes] = useState([]);
    const [arquivo, setArquivo] = useState(null);
    const [resultado, setResultado] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const [isRemoving, setIsRemoving] = useState(false);
    const [refresh, setRefresh] = useState(0);
    const [fileInputKey, setFileInputKey] = useState(0);

    useEffect(() => {
        const fetchEnem = async () => {
            try {
                const [enem, cadernos] = await Promise.all([provasEnemApi.getByProva(codigoProva), provasEnemApi.getCadernos(codigoProva)]);
                setIsEnem(Boolean(enem.success));
                setFormData(enem.success ? {
                    ano: enem.object.ano,
                    dia: String(enem.object.dia),
                    aplicacao: enem.object.aplicacao,
                    linguaEstrangeira: enem.object.linguaEstrangeira ?? '',
                    corCadernoBase: enem.object.corCadernoBase ?? '',
                    numeroCadernoBase: enem.object.numeroCadernoBase ?? '',
                } : emptyForm);
                setPosicoes(cadernos.object || []);
            } catch {
                toast.error('Erro ao buscar os dados do Enem.');
            }
        };
        fetchEnem();
    }, [codigoProva, refresh]);

    const cores = useMemo(() => [...new Map(posicoes.map((item) => [item.cor, item])).values()].map((item) => ({ cor: item.cor, numeroCaderno: item.numeroCaderno })), [posicoes]);

    const linhas = useMemo(() => {
        const questoes = new Map();
        posicoes.forEach((item) => {
            const linha = questoes.get(item.codigoQuestao) ?? { codigoQuestao: item.codigoQuestao, numeroQuestao: item.numeroQuestao, lingua: item.lingua, codigoItem: item.codigoItem, cores: {} };
            linha.cores[item.cor] = item.posicao;
            questoes.set(item.codigoQuestao, linha);
        });
        return [...questoes.values()].sort((a, b) => a.numeroQuestao - b.numeroQuestao || (a.lingua ?? '').localeCompare(b.lingua ?? ''));
    }, [posicoes]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((previous) => ({ ...previous, [name]: value }));
    };

    const save = async () => {
        if (!formData.ano) {
            toast.warning('Informe o ano do Enem.');
            return;
        }
        setIsSaving(true);
        try {
            const payload = {
                codigoProva,
                ano: Number(formData.ano),
                dia: Number(formData.dia),
                aplicacao: formData.aplicacao,
                linguaEstrangeira: formData.linguaEstrangeira || null,
                corCadernoBase: formData.corCadernoBase || null,
                numeroCadernoBase: formData.numeroCadernoBase ? Number(formData.numeroCadernoBase) : null,
            };
            const response = await provasEnemApi.save(payload);
            if (!response.success) {
                toast.warn(response.message || 'Erro ao salvar os dados do Enem!');
                return;
            }
            toast.success('Prova marcada como Enem!');
            setRefresh((previous) => previous + 1);
        } catch {
            toast.error('Erro ao salvar os dados do Enem!');
        } finally {
            setIsSaving(false);
        }
    };

    const remove = async () => {
        setIsRemoving(false);
        try {
            const response = await provasEnemApi.delete(codigoProva);
            if (!response.success) {
                toast.warn(response.message || 'Erro ao remover a marcação do Enem!');
                return;
            }
            toast.success('Marcação do Enem removida!');
            setResultado(null);
            setRefresh((previous) => previous + 1);
        } catch {
            toast.error('Erro ao remover a marcação do Enem!');
        }
    };

    const carregar = async () => {
        if (!arquivo) {
            toast.warning('Selecione o arquivo ITENS_PROVA do Inep.');
            return;
        }
        setIsSaving(true);
        try {
            const response = await provasEnemApi.carga(codigoProva, await readAsText(arquivo));
            setResultado(response.object ?? { message: response.message, avisos: [] });
            if (!response.success) {
                toast.warn(response.message || 'Erro ao carregar a ordem dos cadernos!');
                return;
            }
            toast.success(response.message);
            setArquivo(null);
            setFileInputKey((previous) => previous + 1);
            setRefresh((previous) => previous + 1);
        } catch {
            toast.error('Erro ao carregar a ordem dos cadernos!');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="card border-0 shadow-sm mt-4">
            <ConfirmModal isOpen={isRemoving} title="Remover marcação do Enem" message="Deseja remover a marcação do Enem e a ordem dos cadernos desta prova?" onYes={remove} onNo={() => setIsRemoving(false)} />
            <div className="card-header bg-body d-flex justify-content-between align-items-center gap-2">
                <h2 className="h5 mb-0">Enem</h2>
                {isEnem && <span className="badge text-bg-success">Prova do Enem</span>}
            </div>
            <div className="card-body">
                <div className="row g-3 align-items-end">
                    <div className="col-6 col-md-2">
                        <label htmlFor="enemAno" className="form-label">Ano</label>
                        <input id="enemAno" name="ano" type="number" className="form-control" value={formData.ano} onChange={handleChange} min={1998} max={2100} />
                    </div>
                    <div className="col-6 col-md-2">
                        <label htmlFor="enemDia" className="form-label">Dia</label>
                        <select id="enemDia" name="dia" className="form-select" value={formData.dia} onChange={handleChange}>
                            <option value="1">1º dia</option>
                            <option value="2">2º dia</option>
                        </select>
                    </div>
                    <div className="col-6 col-md-2">
                        <label htmlFor="enemAplicacao" className="form-label">Aplicação</label>
                        <select id="enemAplicacao" name="aplicacao" className="form-select" value={formData.aplicacao} onChange={handleChange}>
                            <option value="Regular">Regular</option>
                            <option value="PPL">PPL</option>
                        </select>
                    </div>
                    <div className="col-6 col-md-3">
                        <label htmlFor="enemLingua" className="form-label">Língua estrangeira</label>
                        <select id="enemLingua" name="linguaEstrangeira" className="form-select" value={formData.linguaEstrangeira} onChange={handleChange}>
                            <option value="">Identificar na carga</option>
                            {Object.entries(linguas).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                        </select>
                    </div>
                    <div className="col-12 col-md-3 d-flex gap-2">
                        <button type="button" className="btn btn-primary" onClick={save} disabled={isSaving}>
                            <i className="bi bi-check-lg me-1" aria-hidden="true"></i>
                            {isEnem ? 'Salvar' : 'Marcar como Enem'}
                        </button>
                        {isEnem && (
                            <button type="button" className="btn btn-outline-danger" onClick={() => setIsRemoving(true)} aria-label="Remover marcação do Enem">
                                <i className="bi bi-trash" aria-hidden="true"></i>
                            </button>
                        )}
                    </div>
                </div>

                {isEnem && (
                    <>
                        <p className="text-body-secondary small mt-3 mb-0">
                            Caderno base: {formData.corCadernoBase ? `${formData.numeroCadernoBase ? `${formData.numeroCadernoBase} - ` : ''}${formData.corCadernoBase}` : 'não identificado'}
                            {formData.linguaEstrangeira && ` · Língua estrangeira: ${linguas[formData.linguaEstrangeira]}`}
                        </p>
                        <div className="row g-3 align-items-end mt-1">
                            <div className="col-md-9">
                                <label htmlFor="enemArquivo" className="form-label">Arquivo ITENS_PROVA do Inep (.csv)</label>
                                <input key={fileInputKey} id="enemArquivo" type="file" className="form-control" accept=".csv,text/csv" onChange={(event) => setArquivo(event.target.files?.[0] ?? null)} />
                            </div>
                            <div className="col-md-3">
                                <button type="button" className="btn btn-outline-primary w-100" onClick={carregar} disabled={isSaving}>
                                    <i className="bi bi-upload me-1" aria-hidden="true"></i>
                                    Carregar ordem
                                </button>
                            </div>
                        </div>
                    </>
                )}

                {resultado && (
                    <div className={`alert ${resultado.avisos?.length ? 'alert-warning' : 'alert-success'} mt-3 mb-0`}>
                        <div className="fw-semibold">{resultado.message}</div>
                        {resultado.quantidade > 0 && <div className="small">{resultado.quantidade} posições gravadas em {resultado.cores.length} cores ({resultado.cores.join(', ')}).</div>}
                        {resultado.parametrosTri > 0 && <div className="small">{resultado.parametrosTri} itens do ano gravados com os parâmetros TRI.</div>}
                        {resultado.avisos?.length > 0 && (
                            <ul className="small mb-0 mt-2">
                                {resultado.avisos.map((aviso) => <li key={aviso}>{aviso}</li>)}
                            </ul>
                        )}
                    </div>
                )}

                {isEnem && linhas.length === 0 && <p className="text-body-secondary mt-3 mb-0">Ordem dos cadernos ainda não carregada.</p>}
                {linhas.length > 0 && (
                    <div className="table-responsive mt-3" style={{ maxHeight: '480px' }}>
                        <table className="table table-sm table-striped align-middle mb-0">
                            <thead className="sticky-top">
                                <tr>
                                    <th scope="col">Questão</th>
                                    <th scope="col">Item Inep</th>
                                    {cores.map((item) => <th key={item.cor} scope="col" className="text-center">{item.numeroCaderno ? `${item.numeroCaderno} - ` : ''}{item.cor}</th>)}
                                </tr>
                            </thead>
                            <tbody>
                                {linhas.map((linha) => (
                                    <tr key={linha.codigoQuestao}>
                                        <td>{linha.numeroQuestao}{linha.lingua && <span className="text-body-secondary small ms-1">({linguas[linha.lingua]})</span>}</td>
                                        <td className="text-body-secondary small">{linha.codigoItem}</td>
                                        {cores.map((item) => <td key={item.cor} className="text-center">{linha.cores[item.cor] ?? '-'}</td>)}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProvaEnemForm;
