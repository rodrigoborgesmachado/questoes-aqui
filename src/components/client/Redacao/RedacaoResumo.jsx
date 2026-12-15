import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import redacoesApi from '../../../services/apiServices/redacoesApi';
import { exames, temRedacoes } from '../../../utils/redacao';

export default function RedacaoResumo({ exame = exames.ufu, somenteComDados = false }) {
    const [data, setData] = useState(null);
    const [error, setError] = useState(false);
    const [retry, setRetry] = useState(0);
    useEffect(() => {
        let active = true;
        redacoesApi.resumo(exame).then((result) => active && setData(result)).catch(() => active && setError(true));
        return () => { active = false; };
    }, [exame, retry]);
    if (somenteComDados && !temRedacoes(data)) return null;
    return <section className="card border-0 shadow-sm my-4" aria-label={`Progresso em redação ${exame.nome}`}>
        <div className="card-body p-4">
            <div className="d-flex flex-wrap justify-content-between gap-2 mb-3">
                <h2 className="h5 mb-0"><i className="bi bi-pen me-2" aria-hidden="true" />Redação {exame.nome}</h2>
                <Link to={`/redacao/${exame.slug}`}>Temas e minhas redações</Link>
            </div>
            {error ? <div role="status">Não foi possível carregar o resumo de redação. <button className="btn btn-link btn-sm" onClick={() => { setError(false); setRetry((n) => n + 1); }}>Tentar novamente</button></div>
                : !data ? <p role="status" className="mb-0">Carregando redações…</p>
                    : <><div className="row g-3">
                        {[['Rascunhos', data.rascunhos], ['Corrigidas', data.corrigidas], ['Média estimada', data.media == null ? '—' : `${Number(data.media.toFixed(1))} / ${data.notaMaxima}`], ['Melhor nota', data.melhor == null ? '—' : `${data.melhor} / ${data.notaMaxima}`]].map(([label, value]) => <div className="col-6 col-md-3" key={label}><span className="small text-body-secondary d-block">{label}</span><strong className="fs-5">{value}</strong></div>)}
                    </div><p className="small text-body-secondary mb-0 mt-3">{data.propostas} propostas com correção. As notas são estimativas por IA e ficam separadas do desempenho nas questões. Treino e correção exclusivos do Premium.</p></>}
        </div>
    </section>;
}

export function RedacaoResumos() {
    return Object.values(exames).map((exame) => <RedacaoResumo key={exame.slug} exame={exame} somenteComDados />);
}
