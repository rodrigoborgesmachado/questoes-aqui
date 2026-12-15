import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import adminRedacoesApi from '../../../services/apiServices/adminRedacoesApi';
import AdminRedacoesResumo from '../../../components/admin/Redacoes/AdminRedacoesResumo';
import Pagination from '../../../components/common/Pagination/Pagination';
import { exameDaTentativa, exames, normalizeEssayCorrection } from '../../../utils/redacao';
import { EssayFeedback } from '../../client/Redacao/EssayFeedback';
import '../../client/Redacao/Redacao.css';

const statusLabel = { rascunho: 'Rascunho', corrigindo: 'Em correção', corrigida: 'Corrigida' };
const date = (value) => value ? new Date(`${value}${/Z$|[+-]\d\d:\d\d$/.test(value) ? '' : 'Z'}`).toLocaleString('pt-BR') : '—';
const filterFields = [
    ['busca', 'Buscar usuário, e-mail, tema ou proposta', 'search'],
    ['codigoUsuario', 'Código do usuário', 'number'],
    ['exame', 'Exame', 'text'],
    ['edicao', 'Edição', 'text'],
    ['propostaId', 'Identificador da proposta', 'text'],
    ['inicio', 'Criadas a partir de', 'date'],
    ['fim', 'Criadas até', 'date'],
];

function requestFilters(params) {
    const allowed = new Set([...filterFields.map(([key]) => key), 'status', 'instituicao']);
    const filters = Object.fromEntries([...params].filter(([k, v]) => v && allowed.has(k)));
    for (const key of ['inicio', 'fim']) {
        if (!filters[key]) continue;
        const value = new Date(`${filters[key]}T00:00:00`);
        if (key === 'fim') value.setDate(value.getDate() + 1);
        if (!Number.isFinite(value.getTime()) || value.getFullYear() > 9999) { delete filters[key]; continue; }
        filters[key] = value.toISOString();
    }
    return filters;
}

function RedacoesFiltros({ params, setParams }) {
    const [form, setForm] = useState(() => Object.fromEntries(params));
    const submit = (event) => {
        event.preventDefault();
        setParams(Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]).filter(([k, v]) => v && k !== 'page')));
    };
    return (
        <form className="card card-body border-0 shadow-sm mb-4" onSubmit={submit} aria-label="Filtros de redações">
            <div className="row g-3">
                {filterFields.map(([key, label, type]) => <div key={key} className={key === 'busca' ? 'col-md-6' : 'col-sm-6 col-lg-3'}><label className="form-label" htmlFor={`redacoes-${key}`}>{label}</label><input id={`redacoes-${key}`} className="form-control" type={type} min={type === 'number' ? 1 : undefined} maxLength={type === 'text' ? 150 : 200} value={form[key] || ''} onChange={(e) => setForm({ ...form, [key]: e.target.value })} /></div>)}
                <div className="col-sm-6 col-lg-3"><label className="form-label" htmlFor="redacoes-instituicao">Instituição</label><select id="redacoes-instituicao" className="form-select" value={form.instituicao || ''} onChange={(e) => setForm({ ...form, instituicao: e.target.value })}><option value="">Todas</option>{Object.values(exames).map((e) => <option key={e.instituicao} value={e.instituicao}>{e.nome}</option>)}</select></div>
                <div className="col-sm-6 col-lg-3"><label className="form-label" htmlFor="redacoes-status">Situação da tentativa</label><select id="redacoes-status" className="form-select" value={form.status || ''} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="">Todas</option>{Object.entries(statusLabel).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></div>
            </div>
            <div className="d-flex gap-2 mt-3"><button className="btn btn-primary" type="submit">Filtrar</button><button className="btn btn-outline-secondary" type="button" onClick={() => { setForm({}); setParams({}); }}>Limpar filtros</button></div>
        </form>
    );
}

export default function RedacoesPage() {
    const [params, setParams] = useSearchParams();
    const [resource, setResource] = useState({ key: '', data: null, error: false });
    const [retry, setRetry] = useState(0);
    const query = params.toString();
    const page = Math.min(1000000, Math.max(1, Math.floor(Number(params.get('page'))) || 1));
    useEffect(() => {
        const lifecycle = { active: true };
        adminRedacoesApi.listar({ ...requestFilters(new URLSearchParams(query)), page, quantity: 30 })
            .then((data) => lifecycle.active && setResource({ key: query, data, error: false }))
            .catch(() => lifecycle.active && setResource({ key: query, data: null, error: true }));
        return () => { lifecycle.active = false; };
    }, [query, page, retry]);
    const current = resource.key === query ? resource : { data: null, error: false };
    const filtros = requestFilters(params);
    return <div>
        <h1 className="h3 mb-1">Redações dos usuários</h1>
        <p className="text-body-secondary mb-4">Consulte rascunhos, tentativas corrigidas e avaliações por instituição e exame.</p>
        <RedacoesFiltros key={query} params={params} setParams={setParams} />
        <AdminRedacoesResumo key={JSON.stringify(filtros)} filtros={filtros} />
        {current.error ? <div className="alert alert-danger" role="alert">Não foi possível carregar as redações. <button className="btn btn-link" onClick={() => setRetry((n) => n + 1)}>Tentar novamente</button></div>
            : !current.data ? <p role="status">Carregando redações…</p> : <div className="card border-0 shadow-sm">
                <div className="table-responsive"><table className="table table-hover align-middle mb-0"><thead><tr><th>Usuário</th><th>Instituição / exame</th><th>Proposta</th><th>Situação</th><th>Nota estimada</th><th>Atualizada</th><th>Detalhes</th></tr></thead><tbody>
                    {current.data.items.map((a) => <tr key={a.id}><td><strong>{a.usuarioNome}</strong><small className="d-block text-body-secondary">#{a.codigoUsuario} · {a.usuarioEmail}</small></td><td>{a.instituicao.toUpperCase()} / {a.exame}</td><td><strong>{exameDaTentativa(a).rotulo(a.edicao, a.situacao)}</strong><span className="d-block small">{a.generoTextual} · {a.tema}</span></td><td>{statusLabel[a.status] || a.status}</td><td>{a.status === 'corrigida' ? `${a.nota} / ${a.notaMaxima}` : '—'}</td><td>{date(a.updatedAt)}</td><td><Link className="btn btn-outline-primary btn-sm" to={`/redacoes/${a.id}${query ? `?${query}` : ''}`} aria-label={`Ver redação de ${a.usuarioNome}`}>Ver redação</Link></td></tr>)}
                    {!current.data.items.length && <tr><td colSpan={7} className="text-center text-body-secondary py-4">Nenhuma redação com esses filtros.</td></tr>}
                </tbody></table></div>
                <div className="card-footer border-0 bg-body d-flex flex-wrap justify-content-between align-items-center gap-3"><span>{current.data.total} tentativas</span><Pagination page={page} totalPages={Math.max(1, Math.ceil(current.data.total / current.data.quantity))} onPageChange={(value) => { const next = new URLSearchParams(params); next.set('page', String(value)); setParams(next); }} /></div>
            </div>}
    </div>;
}

export function RedacaoDetalhePage() {
    const { id } = useParams();
    const [params] = useSearchParams();
    const [data, setData] = useState(null);
    const [error, setError] = useState('');
    const [retry, setRetry] = useState(0);
    useEffect(() => {
        const lifecycle = { active: true };
        adminRedacoesApi.obter(id).then((result) => { if (lifecycle.active) { setData(result); setError(''); } })
            .catch((e) => lifecycle.active && setError(e.response?.status === 404 ? 'Tentativa não encontrada.' : 'Não foi possível carregar a redação.'));
        return () => { lifecycle.active = false; };
    }, [id, retry]);
    let correction = null;
    const exame = exameDaTentativa(data);
    try { if (data?.correcao) correction = normalizeEssayCorrection(data.correcao, exame); } catch { /* Preserva acesso ao texto mesmo com avaliação incompatível. */ }
    return <div className="redacao-page">
        <Link className="d-inline-block mb-3" to={`/redacoes${params.size ? `?${params}` : ''}`}>← Voltar às redações</Link>
        <h1 className="h3 mb-4">Detalhes da redação</h1>
        {error ? <div className="alert alert-danger" role="alert">{error}<button className="btn btn-link" onClick={() => setRetry((n) => n + 1)}>Tentar novamente</button></div> : !data || data.id !== id ? <p role="status">Carregando redação…</p> : <>
            <div className="content-card mb-4"><h2>{data.usuario?.nome || `Usuário #${data.codigoUsuario}`}</h2><p>{data.usuario?.email} · #{data.codigoUsuario}</p><p><strong>{data.instituicao.toUpperCase()} / {data.exame}</strong> · {exame.rotulo(data.edicao, data.situacao)}</p><p>{data.generoTextual} · {data.tema}</p><p className="mb-1">{statusLabel[data.status] || data.status}{data.nota != null && ` · Nota estimada: ${data.nota} / ${data.notaMaxima}`}</p><small className="text-body-secondary d-block">Criada: {date(data.createdAt)} · Atualizada: {date(data.updatedAt)} · Corrigida: {date(data.correctedAt)}</small><small className="text-body-secondary d-block">Proposta: {data.propostaId} · Matriz: {data.versaoMatriz || '—'} · Tentativa: {data.id}</small></div>
            <section className="content-card mb-4" aria-label="Texto da redação"><h2>Texto do aluno</h2><p style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }} className="mb-0">{data.texto || 'Rascunho ainda sem texto.'}</p></section>
            {correction && <EssayFeedback correction={correction} criterios={exame.criterios} />}
            {data.correcao && !correction && <div className="alert alert-warning" role="alert">A avaliação salva possui um formato incompatível com esta versão da tela.</div>}
            <details className="content-card mt-4"><summary>Material utilizado nesta tentativa</summary><p style={{ whiteSpace: 'pre-wrap' }} className="mt-3">{data.material.proposta}</p>{data.material.textosMotivadores.map((text, i) => <p style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }} key={i}>{text}</p>)}</details>
        </>}
    </div>;
}
