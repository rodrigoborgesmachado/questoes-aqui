import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import assinantesApi from '../../../services/apiServices/assinantesApi';
import assinaturasApi from '../../../services/apiServices/assinaturasApi';
import configService from '../../../services/configService';
import { setLoading } from '../../../services/redux/loadingSlice';
import { descreverPlanos, descreverRenovacao, montarOpcoesPlano, situacoesAssinante } from '../../../utils/assinantes';
import { putDateOnPattern, putDateOnPatternOnlyDate } from '../../../utils/functions';
import Pagination from '../../common/Pagination/Pagination';
import { KpiCard } from '../DashboardCards/DashboardCards';

const filtrosIniciais = { situacao: '', plano: '', termo: '' };

const AssinantesPage = () => {
    const dispatch = useDispatch();
    const [resumo, setResumo] = useState(null);
    const [ofertas, setOfertas] = useState([]);
    const [form, setForm] = useState(filtrosIniciais);
    const [consulta, setConsulta] = useState({ ...filtrosIniciais, page: 1 });
    const [lista, setLista] = useState(null);
    const [erroResumo, setErroResumo] = useState(false);
    const [erroLista, setErroLista] = useState(false);
    const [reload, setReload] = useState(0);
    const quantity = configService.getDefaultNumberOfItemsTable();
    const totalPages = Math.ceil((lista?.total || 0) / quantity);
    const planos = montarOpcoesPlano(ofertas, resumo?.planos);

    useEffect(() => {
        assinaturasApi.ofertas().then((response) => setOfertas(response || [])).catch(() => {});
    }, []);

    useEffect(() => {
        let active = true;
        assinantesApi.resumo()
            .then((response) => {
                if (!active) return;
                setResumo(response);
                setErroResumo(false);
            })
            .catch(() => active && setErroResumo(true));
        return () => { active = false; };
    }, [reload]);

    useEffect(() => {
        let active = true;
        const { page, situacao, plano, termo } = consulta;
        dispatch(setLoading(true));
        assinantesApi.listar({ page, quantity, situacao: situacao || undefined, plano: plano || undefined, termo: termo.trim() || undefined })
            .then((response) => {
                if (!active) return;
                setLista(response);
                setErroLista(false);
            })
            .catch(() => active && setErroLista(true))
            .finally(() => dispatch(setLoading(false)));
        return () => { active = false; };
    }, [consulta, quantity, reload, dispatch]);

    const changeForm = ({ target }) => setForm((current) => ({ ...current, [target.name]: target.value }));

    const filtrar = (event) => {
        event.preventDefault();
        setConsulta({ ...form, page: 1 });
    };

    return (
        <div className="container-fluid py-4">
            <div className="mb-4">
                <h1 className="h3 mb-1">Assinantes</h1>
                <p className="text-body-secondary mb-0">Quem assina o premium e como está usando o Questões Aqui.</p>
            </div>

            {(erroResumo || erroLista) && (
                <div className="alert alert-danger d-flex flex-wrap justify-content-between align-items-center gap-3" role="alert">
                    <span>Não foi possível consultar as assinaturas agora.</span>
                    <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setReload((value) => value + 1)}>Tentar novamente</button>
                </div>
            )}

            {resumo && !erroResumo && (
                <div className="row g-3 mb-4">
                    <KpiCard label="Premium ativos" value={resumo.ativos} note={descreverPlanos(resumo.planos)} />
                    <KpiCard label="Novos no mês" value={resumo.novosNoMes} />
                    <KpiCard label="Vencendo em 7 dias" value={resumo.vencendo} note="Sem renovação automática" />
                </div>
            )}

            <div className="card border-0 shadow-sm">
                <div className="card-body">
                    <form className="row g-3 align-items-end mb-4" onSubmit={filtrar}>
                        <div className="col-lg-4 col-md-6">
                            <label htmlFor="termo" className="form-label">Nome ou email</label>
                            <input id="termo" name="termo" type="text" className="form-control" value={form.termo} onChange={changeForm} />
                        </div>
                        <div className="col-lg-2 col-md-6">
                            <label htmlFor="situacao" className="form-label">Situação</label>
                            <select id="situacao" name="situacao" className="form-select" value={form.situacao} onChange={changeForm}>
                                <option value="">Todas</option>
                                {situacoesAssinante.map(({ valor, label }) => <option key={valor} value={valor}>{label}</option>)}
                            </select>
                        </div>
                        <div className="col-lg-3 col-md-6">
                            <label htmlFor="plano" className="form-label">Plano</label>
                            <select id="plano" name="plano" className="form-select" value={form.plano} onChange={changeForm}>
                                <option value="">Todos</option>
                                {planos.map(({ chave, nome }) => <option key={chave} value={chave}>{nome}</option>)}
                            </select>
                        </div>
                        <div className="col-lg-2 col-md-6 d-grid">
                            <button type="submit" className="btn btn-outline-primary">
                                <i className="bi bi-search me-2" aria-hidden="true"></i>
                                Filtrar
                            </button>
                        </div>
                    </form>
                    {lista && !erroLista && (
                        <div className="table-responsive">
                            <table className="table table-hover align-middle mb-0">
                                <thead>
                                    <tr>
                                        <th scope="col">Nome</th>
                                        <th scope="col">Email</th>
                                        <th scope="col">Plano</th>
                                        <th scope="col">Situação</th>
                                        <th scope="col">Início</th>
                                        <th scope="col">Vencimento</th>
                                        <th scope="col">Renovação automática</th>
                                        <th scope="col">Última atividade</th>
                                        <th scope="col">Questões em 30 dias</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {lista.items.map((item) => (
                                        <tr key={item.codigo ?? item.email}>
                                            <td data-label="Nome">{item.nome}</td>
                                            <td data-label="Email">{item.email}</td>
                                            <td data-label="Plano">{item.plano}</td>
                                            <td data-label="Situação">
                                                <span className={`badge ${item.ativo ? 'text-bg-success' : 'text-bg-secondary'}`}>{item.ativo ? 'Ativo' : 'Vencido'}</span>
                                                {item.semUso && <span className="badge text-bg-warning ms-1">Sem uso</span>}
                                            </td>
                                            <td data-label="Início">{putDateOnPatternOnlyDate(item.inicio)}</td>
                                            <td data-label="Vencimento">{putDateOnPatternOnlyDate(item.vencimento)}</td>
                                            <td data-label="Renovação automática">{descreverRenovacao(item.renovacao)}</td>
                                            <td data-label="Última atividade">{putDateOnPattern(item.ultimaAtividade) || '-'}</td>
                                            <td data-label="Questões em 30 dias">{item.questoesUltimos30Dias ?? '-'}</td>
                                        </tr>
                                    ))}
                                    {!lista.items.length && (
                                        <tr>
                                            <td colSpan={9} className="text-center text-body-secondary">Nenhum assinante encontrado.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
                {lista && !erroLista && (
                    <div className="card-footer bg-body border-0 d-flex flex-wrap justify-content-between align-items-center gap-3">
                        <small className="text-body-secondary">Total de itens: {lista.total}</small>
                        <Pagination page={consulta.page} totalPages={totalPages} onPageChange={(page) => setConsulta((current) => ({ ...current, page }))} />
                    </div>
                )}
            </div>
        </div>
    );
};

export default AssinantesPage;
