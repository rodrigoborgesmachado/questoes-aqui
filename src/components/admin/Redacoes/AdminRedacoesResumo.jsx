import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import adminRedacoesApi from '../../../services/apiServices/adminRedacoesApi';

export default function AdminRedacoesResumo({ filtros = {} }) {
    const [data, setData] = useState(null);
    const [error, setError] = useState(false);
    const [retry, setRetry] = useState(0);
    const query = JSON.stringify(filtros);
    useEffect(() => {
        const lifecycle = { active: true };
        adminRedacoesApi.resumo(JSON.parse(query)).then((result) => {
            if (lifecycle.active) { setData(result); setError(false); }
        }).catch(() => lifecycle.active && setError(true));
        return () => { lifecycle.active = false; };
    }, [query, retry]);
    return <section className="card border-0 shadow-sm mb-4" aria-label="Indicadores de redações">
        <div className="card-body">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <div><h2 className="h5 mb-1">Redações</h2><p className="small text-body-secondary mb-0">Tentativas de escrita e correções por instituição e exame.</p></div>
                <Link className="btn btn-outline-primary btn-sm" to="/redacoes">Consultar redações</Link>
            </div>
            {error ? <div className="alert alert-warning mb-0" role="alert">Não foi possível carregar os indicadores de redação. <button className="btn btn-link btn-sm" onClick={() => setRetry((n) => n + 1)}>Tentar novamente</button></div>
                : !data ? <p role="status">Carregando indicadores de redações…</p> : <>
                    <div className="row g-3 mb-3">
                        {[['Tentativas', data.total], ['Usuários com redações', data.usuarios], ['Rascunhos', data.rascunhos], ['Em correção', data.corrigindo], ['Corrigidas', data.corrigidas], [`Criadas em ${data.dias} dias`, data.tentativasRecentes], [`Corrigidas em ${data.dias} dias`, data.corrigidasRecentes]].map(([label, value]) => <div className="col-6 col-md-3" key={label}><span className="small text-body-secondary d-block">{label}</span><strong className="fs-4">{Number(value || 0).toLocaleString('pt-BR')}</strong></div>)}
                    </div>
                    {data.modalidades.some((m) => m.corrigidas > 0) ? <div className="table-responsive"><table className="table table-sm align-middle mb-0"><caption>Notas estimadas por IA. Médias separadas por instituição, exame, escala e matriz.</caption><thead><tr><th>Instituição / exame</th><th>Matriz</th><th>Corrigidas</th><th>Média</th><th>Melhor nota</th></tr></thead><tbody>{data.modalidades.filter((m) => m.corrigidas > 0).map((m) => <tr key={`${m.instituicao}:${m.exame}:${m.versaoMatriz}:${m.notaMaxima}`}><td>{m.instituicao.toUpperCase()} / {m.exame}</td><td className="small">{m.versaoMatriz}</td><td>{m.corrigidas}</td><td>{Number(m.media.toFixed(1)).toLocaleString('pt-BR')} / {m.notaMaxima}</td><td>{m.melhor} / {m.notaMaxima}</td></tr>)}</tbody></table></div> : <p className="text-body-secondary mb-0">Nenhuma redação corrigida neste recorte.</p>}
                </>}
        </div>
    </section>;
}
