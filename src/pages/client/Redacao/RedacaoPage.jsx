import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { selectIsPremium } from '../../../services/redux/assinaturaSlice';
import PremiumConvite from '../../../components/client/Assinatura/PremiumConvite';
import RedacaoResumo from '../../../components/client/Redacao/RedacaoResumo';
import Seo from '../../../components/common/Seo/Seo';
import redacoesApi from '../../../services/apiServices/redacoesApi';
import { draftRequest, essayMotivators, normalizeEssayCorrection, propostasUfu, redacaoError, redacaoUrl } from '../../../utils/redacao';
import { EssaySupport } from './EssayMaterial';
import { EssayFeedback } from './EssayFeedback';
import './Redacao.css';

const CatalogMaterial = lazy(() => import('./RedacaoMaterial'));
const date = (value) => new Date(`${value}${/Z$|[+-]\d\d:\d\d$/.test(value) ? '' : 'Z'}`).toLocaleString('pt-BR');

export default function RedacaoPage() {
    const { slug } = useParams();
    const [params] = useSearchParams();
    const user = useSelector((s) => s.auth.code);
    const premium = useSelector(selectIsPremium);
    const loaded = useSelector((s) => s.assinatura.carregada);
    return <div className="redacao-page">
        <Seo noindex title="Treinar redação UFU" description="Pratique com propostas da UFU, receba avaliação por IA e acompanhe suas tentativas." />
        {!loaded && !premium ? <p role="status">Verificando assinatura…</p> : <>
            {!premium && <div className="card card-body mb-4"><PremiumConvite motivo="redacao" /></div>}
            <Suspense fallback={<p role="status">Carregando propostas…</p>}>
                <CatalogMaterial>{(texts) => slug
                    ? <Editor key={`${user}:${slug}:${params.get('tentativa') || 'new'}`} texts={texts} slug={slug} attemptId={params.get('tentativa')} premium={premium} user={user} />
                    : <Catalog texts={texts} premium={premium} />}</CatalogMaterial>
            </Suspense>
        </>}
    </div>;
}

function Catalog({ texts, premium }) {
    const navigate = useNavigate();
    const [search, setSearch] = useState('');
    const [genre, setGenre] = useState('');
    const [page, setPage] = useState(1);
    const [history, setHistory] = useState(null);
    const [retry, setRetry] = useState(0);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    useEffect(() => {
        let active = true;
        redacoesApi.listar({ page }).then((data) => active && setHistory(data)).catch((e) => active && setError(redacaoError(e)));
        return () => { active = false; };
    }, [page, retry]);
    const start = async (entry) => {
        if (busy) return;
        setBusy(true);
        setError('');
        try {
            const result = await redacoesApi.salvar(crypto.randomUUID(), draftRequest(entry, texts[entry.process.period], ''));
            navigate(redacaoUrl(result));
        } catch (e) { setError(redacaoError(e)); } finally { setBusy(false); }
    };
    const normalized = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const rows = propostasUfu.filter((e) => (!genre || e.proposal.genre === genre) && normalized(`${e.process.period} ${e.proposal.theme} ${e.proposal.genre}`).includes(normalized(search)));
    return <>
        <div className="mb-4"><h1 className="h3">Treine sua redação para a UFU</h1><p className="text-body-secondary">Escolha uma proposta, leia os textos motivadores e escreva. Receba uma estimativa de nota e orientações por critério.</p><Link to="/provas?tipos=UFU&aba=redacao">Guia da redação UFU</Link></div>
        <RedacaoResumo />
        {error && <div className="alert alert-danger" role="alert">{error} <button className="btn btn-link btn-sm" onClick={() => { setError(''); setRetry((n) => n + 1); }}>Atualizar histórico</button></div>}
        <section className="content-card mb-4" aria-label="Histórico de redações">
            <h2>Minhas redações</h2>
            {!history ? <p role="status">{error ? 'Histórico indisponível.' : 'Carregando histórico…'}</p> : <>
                {!history.items.length && <p className="text-body-secondary">Você ainda não tem tentativas. Escolha um tema abaixo para começar.</p>}
                <ul className="essay-recent-list">{history.items.map((a) => <li key={a.id}><Link to={redacaoUrl(a)}><strong>{a.edicao} · Situação {a.situacao} · {a.generoTextual}</strong><small>{a.tema}</small><small>{date(a.updatedAt)}</small></Link><span className="badge-soft">{a.status === 'corrigida' ? `${a.nota} / ${a.notaMaxima}` : a.status === 'corrigindo' ? 'Em correção' : 'Rascunho'}</span></li>)}</ul>
                {history.total > history.quantity && <div className="d-flex align-items-center gap-3 mt-3"><button className="btn btn-outline-secondary btn-sm" disabled={page === 1} onClick={() => { setHistory(null); setPage(page - 1); }}>Anterior</button><span>Página {page}</span><button className="btn btn-outline-secondary btn-sm" disabled={page * history.quantity >= history.total} onClick={() => { setHistory(null); setPage(page + 1); }}>Próxima</button></div>}
            </>}
        </section>
        <section aria-label="Escolher proposta"><h2>Sobre o que vamos escrever?</h2>
            <div className="row g-3 mb-4"><div className="col-md-8"><label className="form-label" htmlFor="essay-search">Buscar tema ou edição</label><input id="essay-search" className="form-control" type="search" value={search} onChange={(e) => setSearch(e.target.value)} /></div><div className="col-md-4"><label className="form-label" htmlFor="essay-genre">Gênero textual</label><select id="essay-genre" className="form-select" value={genre} onChange={(e) => setGenre(e.target.value)}><option value="">Todos os gêneros</option>{[...new Set(propostasUfu.map((e) => e.proposal.genre))].sort().map((g) => <option key={g}>{g}</option>)}</select></div></div>
            <div className="essay-practice-catalog">{rows.map((entry) => <article className="content-card essay-theme-card" key={entry.id}><span className="badge-soft mb-3">{entry.process.period} · Situação {entry.proposal.situation}</span><span className="eyebrow">{entry.proposal.genre}</span><h3>{entry.proposal.theme}</h3><button className="btn btn-outline-primary mt-3" disabled={!premium || busy} onClick={() => start(entry)}>Escrever sobre este tema</button></article>)}</div>
            {!rows.length && <p>Nenhuma proposta com esses filtros.</p>}
        </section>
    </>;
}

function Editor({ texts, slug, attemptId, premium, user }) {
    const entry = propostasUfu.find((e) => e.id === slug);
    const [attempt, setAttempt] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(Boolean(attemptId));
    const [retry, setRetry] = useState(0);
    useEffect(() => {
        if (!attemptId) return;
        let active = true;
        redacoesApi.obter(attemptId).then((a) => {
            if (!active) return;
            if (a.propostaId !== slug || a.instituicao !== 'ufu' || a.exame !== 'vestibular') throw new Error('proposal');
            setAttempt(a);
            setError('');
        }).catch((e) => active && setError(redacaoError(e))).finally(() => active && setLoading(false));
        return () => { active = false; };
    }, [attemptId, slug, retry]);
    if (!entry) return <div className="alert alert-warning">Proposta não encontrada. <Link to="/redacao/ufu">Voltar aos temas</Link></div>;
    return <>
        <Link to="/redacao/ufu" className="d-inline-block mb-3">← Temas e minhas redações</Link>
        <h1 className="h3">{entry.process.title} · Situação {entry.proposal.situation}</h1><p className="text-body-secondary">{entry.proposal.genre} · {entry.proposal.theme}</p>
        {error && <div className="alert alert-danger" role="alert">{error} <button className="btn btn-link" onClick={() => { setLoading(true); setRetry((n) => n + 1); }}>Tentar novamente</button></div>}
        {loading ? <p role="status">Carregando tentativa…</p> : !attemptId ? <StartProposal entry={entry} edition={texts[entry.process.period]} premium={premium} /> : attempt && <Workspace key={`${attempt?.id || 'new'}:${retry}`} entry={entry} edition={texts[entry.process.period]} attempt={attempt} premium={premium} user={user} onReload={() => { setLoading(true); setRetry((n) => n + 1); }} />}
    </>;
}

function StartProposal({ entry, edition, premium }) {
    const navigate = useNavigate();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const lock = useRef(false);
    const start = async () => {
        if (lock.current) return;
        lock.current = true;
        setBusy(true);
        try { const result = await redacoesApi.salvar(crypto.randomUUID(), draftRequest(entry, edition, '')); navigate(redacaoUrl(result), { replace: true }); }
        catch (e) { setError(redacaoError(e)); } finally { lock.current = false; setBusy(false); }
    };
    return <section className="content-card">
        <p>Crie uma tentativa para começar a escrever e salvar o rascunho na sua conta.</p>
        {error && <div className="alert alert-danger" role="alert">{error}</div>}
        <button className="btn btn-primary mb-4" disabled={!premium || busy} onClick={start}>{busy ? 'Criando tentativa…' : 'Começar uma tentativa'}</button>
        <EssaySupport entry={entry} edition={edition} />
    </section>;
}

function Workspace({ entry, edition, attempt, premium, user, onReload }) {
    const navigate = useNavigate();
    const [id] = useState(() => attempt?.id || crypto.randomUUID());
    const cacheKey = `redacao:${user}:ufu:${attempt?.id || entry.id}`;
    const [text, setText] = useState(attempt?.texto || '');
    const [recovery, setRecovery] = useState(() => {
        try { const value = localStorage.getItem(cacheKey); return value && value !== (attempt?.texto || '') ? value : null; } catch { return null; }
    });
    const [record, setRecord] = useState(attempt);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [saving, setSaving] = useState(false);
    const [savedText, setSavedText] = useState(attempt?.texto || '');
    const [panel, setPanel] = useState('writing');
    const version = useRef(attempt?.versao || 0);
    const saved = useRef(attempt?.texto || '');
    const queue = useRef(Promise.resolve());
    const lock = useRef(false);
    const timer = useRef(null);
    const corrected = record?.status === 'corrigida';
    const inProgress = record?.status === 'corrigindo';
    const writable = premium && !corrected && !inProgress;
    let correction = null;
    try { if (record?.correcao) correction = normalizeEssayCorrection(record.correcao); } catch { /* O texto e a tentativa continuam acessíveis. */ }
    const persist = (value) => {
        const pending = queue.current.catch(() => {}).then(async () => {
            if (value === saved.current && version.current > 0) return;
            setSaving(true);
            try {
                const result = await redacoesApi.salvar(id, draftRequest(entry, edition, value, version.current));
                version.current = result.versao;
                saved.current = value;
                setSavedText(value);
                setRecord(result);
                setError('');
            } catch (e) { setError(redacaoError(e)); throw e; } finally { setSaving(false); }
        });
        queue.current = pending;
        return pending;
    };
    useEffect(() => {
        const warn = (event) => { if (text !== savedText || busy) { event.preventDefault(); event.returnValue = ''; } };
        window.addEventListener('beforeunload', warn);
        return () => window.removeEventListener('beforeunload', warn);
    }, [text, savedText, busy]);
    useEffect(() => () => clearTimeout(timer.current), []);
    const change = (value) => {
        setText(value);
        try { localStorage.setItem(cacheKey, value); } catch { setError('Não foi possível guardar a cópia neste navegador. Salve o rascunho na conta antes de sair.'); }
        clearTimeout(timer.current);
        timer.current = setTimeout(() => { persist(value).catch(() => {}); }, 1000);
    };
    const submit = async (event) => {
        event.preventDefault();
        if (lock.current || !writable || !text.trim()) return;
        lock.current = true;
        setBusy(true);
        clearTimeout(timer.current);
        setError('');
        try {
            await persist(text);
            const result = await redacoesApi.corrigir(id, version.current);
            version.current = result.versao;
            setRecord(result);
            setError('');
            try { localStorage.removeItem(cacheKey); } catch { /* O histórico já está salvo na API. */ }
        } catch (e) {
            setError(redacaoError(e));
            // Uma desconexão pode acontecer depois de a API ter salvo a avaliação.
            try {
                const latest = await redacoesApi.obter(id);
                version.current = latest.versao;
                setRecord(latest);
                if (latest.status === 'corrigida') setError('');
            } catch { /* Permite consultar novamente. */ }
        } finally { lock.current = false; setBusy(false); }
    };
    const startNew = async () => {
        if (lock.current) return;
        lock.current = true;
        setBusy(true);
        try { const result = await redacoesApi.salvar(crypto.randomUUID(), draftRequest(entry, edition, '')); navigate(redacaoUrl(result)); }
        catch (e) { setError(redacaoError(e)); } finally { lock.current = false; setBusy(false); }
    };
    // Nas tentativas existentes, apresenta o material que foi efetivamente utilizado.
    const sameMaterial = !attempt?.material || (attempt.material.proposta === [...edition.guidelines, edition[entry.proposal.situation].command].join('\n\n')
        && JSON.stringify(attempt.material.textosMotivadores) === JSON.stringify(essayMotivators(edition[entry.proposal.situation].prompt)));
    const supportEdition = sameMaterial ? edition : { guidelines: [], [entry.proposal.situation]: { command: attempt.material.proposta, prompt: attempt.material.textosMotivadores.flatMap((t) => t.split('\n')) } };
    return <>
        <div className="essay-mobile-switch mb-3">{[['writing', 'Escrever'], ['support', 'Material de apoio']].map(([value, label]) => <button key={value} className={`btn btn-${panel === value ? 'primary' : 'outline-primary'}`} aria-pressed={panel === value} onClick={() => setPanel(value)}>{label}</button>)}</div>
        <div className="essay-workspace">
            <aside className={`content-card essay-support ${panel === 'support' ? 'essay-panel-active' : ''}`}><EssaySupport entry={entry} edition={supportEdition} /></aside>
            <section className={`content-card essay-editor ${panel === 'writing' ? 'essay-panel-active' : ''}`} aria-label="Área de escrita">
                <h2>{corrected ? 'Sua redação corrigida' : 'Escreva sua redação'}</h2>
                <p className="small text-body-secondary">Respeite o gênero e as instruções da proposta. Inclua título e assinatura fictícia quando solicitado.</p>
                {recovery && writable && <div className="alert alert-warning">Há uma cópia local diferente do texto salvo na conta. <button className="btn btn-link btn-sm" disabled={busy} onClick={() => { change(recovery); setRecovery(null); }}>Recuperar texto local</button><button className="btn btn-link btn-sm" onClick={() => { setRecovery(null); try { localStorage.removeItem(cacheKey); } catch { /* Sem alteração no servidor. */ } }}>Descartar cópia local</button></div>}
                <form onSubmit={submit}>
                    <label className="form-label" htmlFor="essay-writing">Sua redação</label>
                    <textarea id="essay-writing" className="form-control essay-writing-paper" rows={19} maxLength={20000} value={text} readOnly={!writable || busy} onChange={(e) => change(e.target.value)} aria-describedby="essay-meta" />
                    <div id="essay-meta" className="essay-editor-meta"><span>{text.trim() ? text.trim().split(/\s+/).length : 0} palavras · {text.length.toLocaleString('pt-BR')} / 20.000 caracteres</span><span role="status">{saving ? 'Salvando na conta…' : text === savedText ? 'Salvo na conta' : 'Alterações ainda não salvas na conta'}</span></div>
                    {error && <div className="alert alert-danger" role="alert">{error}</div>}
                    {writable && <div className="d-flex flex-wrap gap-2 mt-3"><button type="button" className="btn btn-outline-secondary" disabled={busy || saving} onClick={() => { clearTimeout(timer.current); persist(text).catch(() => {}); }}>Salvar rascunho</button><button className="btn btn-primary" type="submit" disabled={busy || !text.trim()}>{busy ? 'Avaliando sua redação…' : 'Receber correção por IA'}</button></div>}
                </form>
                {(corrected || inProgress || error) && <button type="button" className="btn btn-outline-secondary mt-3" disabled={busy || saving} onClick={onReload}>Atualizar tentativa</button>}
                {inProgress && <p role="status" className="mt-3">Esta tentativa está em correção. Atualize em instantes. Se a execução foi interrompida, é possível tentar novamente após cinco minutos.</p>}
                {inProgress && premium && <button className="btn btn-outline-primary mt-2" disabled={busy} onClick={async () => { if (lock.current) return; lock.current = true; setBusy(true); setError(''); try { const result = await redacoesApi.corrigir(id, version.current); setRecord(result); version.current = result.versao; setError(''); } catch (e) { setError(redacaoError(e)); } finally { lock.current = false; setBusy(false); } }}>Consultar ou retomar correção</button>}
                {corrected && premium && <button className="btn btn-primary mt-3" disabled={busy} onClick={startNew}>Escrever uma nova tentativa</button>}
                <p className="small text-body-secondary mt-3 mb-0">A nota é uma estimativa pedagógica por IA, sem vínculo oficial com a UFU. Caligrafia e quantidade de linhas manuscritas não são avaliadas. Cada tentativa corrigida fica preservada no histórico da sua conta.</p>
            </section>
        </div>
        {correction && <EssayFeedback correction={correction} />}
        {record?.correcao && !correction && <div className="alert alert-warning mt-3">Não foi possível exibir a avaliação desta tentativa. Atualize a página ou fale com o suporte.</div>}
    </>;
}
