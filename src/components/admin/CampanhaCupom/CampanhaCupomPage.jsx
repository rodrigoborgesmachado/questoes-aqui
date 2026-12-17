import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import campanhasCupomApi from '../../../services/apiServices/campanhasCupomApi';
import configService from '../../../services/configService';
import { setLoading } from '../../../services/redux/loadingSlice';
import { putDateOnPattern } from '../../../utils/functions';
import { aplicarResultados, campanhaInicial, dividirEmLotes, filtrarDestinatarios, getStatusEnvio, mensagemErro, montarCampanha, podeReceber, resumirEnvio } from '../../../utils/campanhaCupom';
import BaseModal from '../../common/Modals/BaseModal/BaseModal';
import ConfirmModal from '../../common/Modals/ConfirmModal/ConfirmModal';
import Pagination from '../../common/Pagination/Pagination';

const CampanhaCupomPage = () => {
    const dispatch = useDispatch();
    const formRef = useRef(null);
    const [form, setForm] = useState(campanhaInicial);
    const [cupomLista, setCupomLista] = useState(campanhaInicial.cupom);
    const [items, setItems] = useState([]);
    const [restante, setRestante] = useState(0);
    const [limiteDiario, setLimiteDiario] = useState(0);
    const [filtros, setFiltros] = useState({ busca: '', inicio: '', fim: '', validado: '', pendentes: true });
    const [selecionados, setSelecionados] = useState(() => new Set());
    const [page, setPage] = useState(1);
    const [previa, setPrevia] = useState('');
    const [testado, setTestado] = useState('');
    const [confirmando, setConfirmando] = useState(false);
    const [progresso, setProgresso] = useState(null);
    const quantity = configService.getDefaultNumberOfItemsTable();
    const campanha = montarCampanha(form);
    const conteudo = JSON.stringify(campanha);
    const enviando = Boolean(progresso);

    const filtrados = useMemo(() => filtrarDestinatarios(items, filtros), [items, filtros]);
    const disponiveis = useMemo(() => filtrados.filter(podeReceber), [filtrados]);
    const totalPages = Math.ceil(filtrados.length / quantity);
    const paginaAtual = Math.min(page, Math.max(totalPages, 1));
    const todosSelecionados = disponiveis.length > 0 && disponiveis.every((item) => selecionados.has(item.codigo));

    const carregar = useCallback(async () => {
        dispatch(setLoading(true));
        try {
            const response = await campanhasCupomApi.destinatarios(cupomLista);
            setItems(response.items);
            setRestante(response.restante);
            setLimiteDiario(response.limiteDiario);
            setSelecionados(new Set());
        } catch {
            toast.error('Erro ao buscar os usuários.');
        } finally {
            dispatch(setLoading(false));
        }
    }, [cupomLista, dispatch]);

    useEffect(() => {
        carregar();
    }, [carregar]);

    const changeForm = ({ target }) => setForm((current) => ({ ...current, [target.name]: target.value }));

    const changeFiltro = ({ target }) => {
        setFiltros((current) => ({ ...current, [target.name]: target.type === 'checkbox' ? target.checked : target.value }));
        setPage(1);
    };

    const alternar = (codigo) => setSelecionados((current) => {
        const next = new Set(current);
        if (!next.delete(codigo)) next.add(codigo);
        return next;
    });

    const alternarTodos = () => setSelecionados((current) => {
        const next = new Set(current);
        disponiveis.forEach(({ codigo }) => (todosSelecionados ? next.delete(codigo) : next.add(codigo)));
        return next;
    });

    const executar = async (acao, erro) => {
        if (!formRef.current.reportValidity()) return;
        dispatch(setLoading(true));
        try {
            await acao();
        } catch (error) {
            toast.error(mensagemErro(error, erro));
        } finally {
            dispatch(setLoading(false));
        }
    };

    const abrirPrevia = () => executar(async () => {
        setPrevia((await campanhasCupomApi.previa(campanha)).html);
    }, 'Não foi possível gerar a prévia.');

    const enviarTeste = () => executar(async () => {
        const response = await campanhasCupomApi.teste(campanha);
        if (!response.enviado) {
            toast.error('Não foi possível enviar o teste. Veja os logs.');
            return;
        }
        setTestado(conteudo);
        toast.success(`Teste enviado para ${response.email}.`);
    }, 'Não foi possível enviar o teste.');

    const enviar = async () => {
        setConfirmando(false);
        const codigos = [...selecionados];
        const resultados = [];
        setProgresso({ atual: 0, total: codigos.length });
        try {
            for (const lote of dividirEmLotes(codigos)) {
                const response = await campanhasCupomApi.enviar({ ...campanha, usuarios: lote });
                resultados.push(...response.resultados);
                setItems((current) => aplicarResultados(current, response.resultados));
                setRestante(response.restante);
                setProgresso({ atual: resultados.length, total: codigos.length });
                if (response.resultados.some(({ status }) => status === 'limite')) {
                    toast.warn('O limite diário de emails foi atingido. Continue amanhã com os que faltam.');
                    break;
                }
            }
        } catch (error) {
            toast.error(mensagemErro(error, 'O envio foi interrompido. Atualize a lista para continuar com os que faltam.'));
        } finally {
            const { enviados, erros, pulados } = resumirEnvio(resultados);
            toast.info(`Enviados: ${enviados}. Erros: ${erros}. Pulados: ${pulados}.`, { autoClose: false });
            setSelecionados(new Set());
            setProgresso(null);
        }
    };

    const cupomAlterado = campanha.cupom !== cupomLista;

    return (
        <div className="container-fluid py-4">
            <BaseModal isOpen={Boolean(previa)} title="Prévia do email" size="modal-lg" onClose={() => setPrevia('')}>
                <iframe title="Prévia do email" sandbox="" srcDoc={previa} className="w-100 border rounded bg-white" style={{ height: '60vh' }}></iframe>
            </BaseModal>
            <ConfirmModal isOpen={confirmando} title="Enviar campanha" message={`Deseja enviar o cupom ${campanha.cupom} para ${selecionados.size} usuário(s)? Os emails não podem ser cancelados depois de enviados.`} yesLabel="Enviar" noLabel="Cancelar" onYes={enviar} onNo={() => setConfirmando(false)} />

            <div className="mb-4">
                <h1 className="h3 mb-1">Campanha de cupom</h1>
                <p className="text-body-secondary mb-0">Envie por email um cupom já cadastrado no Sunsale Pedidos.</p>
            </div>

            <form ref={formRef} className="card border-0 shadow-sm mb-4" onSubmit={(event) => event.preventDefault()}>
                <fieldset className="card-body row g-3" disabled={enviando}>
                    <div className="col-md-3">
                        <label className="form-label" htmlFor="campanha-cupom">Cupom</label>
                        <input id="campanha-cupom" name="cupom" className="form-control text-uppercase" value={form.cupom} onChange={changeForm} onBlur={() => setCupomLista(campanha.cupom)} pattern="\s*[A-Za-z0-9_\-]{3,50}\s*" title="De 3 a 50 letras, números, hífen ou sublinhado" required />
                    </div>
                    <div className="col-md-3">
                        <label className="form-label" htmlFor="campanha-validade">Válido até</label>
                        <input id="campanha-validade" name="validade" type="date" className="form-control" value={form.validade} onChange={changeForm} />
                    </div>
                    <div className="col-md-6">
                        <label className="form-label" htmlFor="campanha-assunto">Assunto</label>
                        <input id="campanha-assunto" name="assunto" className="form-control" value={form.assunto} onChange={changeForm} maxLength={150} required />
                    </div>
                    <div className="col-12">
                        <label className="form-label" htmlFor="campanha-mensagem">Mensagem</label>
                        <textarea id="campanha-mensagem" name="mensagem" className="form-control" rows={6} value={form.mensagem} onChange={changeForm} maxLength={2000} required></textarea>
                        <div className="form-text">A saudação, o código, a validade, o botão para os planos e o link de descadastro entram automaticamente. O cupom não é conferido aqui: abra o email de teste e confirme o desconto no pagamento.</div>
                    </div>
                    <div className="col-12 d-flex flex-wrap gap-2">
                        <button type="button" className="btn btn-outline-secondary" onClick={abrirPrevia}>Ver prévia</button>
                        <button type="button" className="btn btn-outline-primary" onClick={enviarTeste}>Enviar teste para mim</button>
                    </div>
                </fieldset>
            </form>

            <div className="card border-0 shadow-sm">
                <div className="card-body">
                    <div className="row g-3 align-items-end mb-3">
                        <div className="col-md-4">
                            <label className="form-label" htmlFor="campanha-busca">Nome ou email</label>
                            <input id="campanha-busca" name="busca" type="search" className="form-control" value={filtros.busca} onChange={changeFiltro} />
                        </div>
                        <div className="col-6 col-md-2">
                            <label className="form-label" htmlFor="campanha-inicio">Cadastro de</label>
                            <input id="campanha-inicio" name="inicio" type="date" className="form-control" value={filtros.inicio} onChange={changeFiltro} />
                        </div>
                        <div className="col-6 col-md-2">
                            <label className="form-label" htmlFor="campanha-fim">Cadastro até</label>
                            <input id="campanha-fim" name="fim" type="date" className="form-control" value={filtros.fim} onChange={changeFiltro} />
                        </div>
                        <div className="col-6 col-md-2">
                            <label className="form-label" htmlFor="campanha-validado">Email validado</label>
                            <select id="campanha-validado" name="validado" className="form-select" value={filtros.validado} onChange={changeFiltro}>
                                <option value="">Todos</option>
                                <option value="sim">Sim</option>
                                <option value="nao">Não</option>
                            </select>
                        </div>
                        <div className="col-md-2">
                            <div className="form-check mb-2">
                                <input id="campanha-pendentes" name="pendentes" type="checkbox" className="form-check-input" checked={filtros.pendentes} onChange={changeFiltro} />
                                <label className="form-check-label" htmlFor="campanha-pendentes">Só quem ainda não recebeu</label>
                            </div>
                        </div>
                    </div>
                    <p className="small text-body-secondary">A lista tem os usuários com email validado e os não validados que já responderam alguma questão.</p>
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                        <div className="form-check">
                            <input id="campanha-todos" type="checkbox" className="form-check-input" checked={todosSelecionados} onChange={alternarTodos} disabled={enviando || disponiveis.length === 0} />
                            <label className="form-check-label" htmlFor="campanha-todos">Selecionar todos os filtrados ({disponiveis.length})</label>
                        </div>
                        <div className="d-flex flex-wrap align-items-center gap-2">
                            <small className="text-body-secondary">Emails disponíveis nas últimas 24 horas: {restante} de {limiteDiario}</small>
                            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={carregar} disabled={enviando}>Atualizar lista</button>
                            <button type="button" className="btn btn-primary btn-sm" onClick={() => formRef.current.reportValidity() && setConfirmando(true)} disabled={enviando || selecionados.size === 0 || testado !== conteudo || cupomAlterado}>Enviar para {selecionados.size}</button>
                        </div>
                    </div>
                    {testado !== conteudo && <p className="small text-body-secondary">Envie o teste com o conteúdo atual para liberar o envio.</p>}
                    {progresso && (
                        <div className="mb-3" role="status">
                            <p className="mb-1">Enviando {progresso.atual} de {progresso.total}. Mantenha esta tela aberta.</p>
                            <progress className="w-100" value={progresso.atual} max={progresso.total}></progress>
                        </div>
                    )}
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead>
                                <tr>
                                    <th scope="col">Enviar</th>
                                    <th scope="col">Nome</th>
                                    <th scope="col">Email</th>
                                    <th scope="col">Cadastro</th>
                                    <th scope="col">Validado</th>
                                    <th scope="col">Situação</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtrados.slice((paginaAtual - 1) * quantity, paginaAtual * quantity).map((item) => (
                                    <tr key={item.codigo}>
                                        <td data-label="Enviar">
                                            <input type="checkbox" className="form-check-input" aria-label={`Selecionar ${item.nome}`} checked={selecionados.has(item.codigo)} onChange={() => alternar(item.codigo)} disabled={enviando || !podeReceber(item)} />
                                        </td>
                                        <td data-label="Nome">{item.nome}</td>
                                        <td data-label="Email" className="text-break">{item.email}</td>
                                        <td data-label="Cadastro">{putDateOnPattern(item.created)}</td>
                                        <td data-label="Validado"><span className={`badge ${item.validado ? 'text-bg-success' : 'text-bg-secondary'}`}>{item.validado ? 'Sim' : 'Não'}</span></td>
                                        <td data-label="Situação"><span className={`badge ${getStatusEnvio(item.status).badge}`}>{getStatusEnvio(item.status).label}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {filtrados.length === 0 && <p className="text-center text-body-secondary py-4 mb-0">Nenhum usuário encontrado.</p>}
                    </div>
                </div>
                <div className="card-footer bg-body border-0 d-flex flex-wrap justify-content-between align-items-center gap-3">
                    <small className="text-body-secondary">Total de itens: {filtrados.length}</small>
                    <Pagination page={paginaAtual} totalPages={totalPages} onPageChange={(next) => next > 0 && next <= totalPages && setPage(next)} />
                </div>
            </div>
        </div>
    );
};

export default CampanhaCupomPage;
