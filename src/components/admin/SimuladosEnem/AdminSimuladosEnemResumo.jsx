import { useEffect, useState } from 'react';
import adminSimuladosEnemApi from '../../../services/apiServices/adminSimuladosEnemApi';
import { descreverEtapa, formatarNota, montarNotas } from '../../../utils/simuladoEnem';

const numero = (value) => Number(value || 0).toLocaleString('pt-BR');
const data = (value) => new Date(`${value}${/Z$|[+-]\d\d:\d\d$/.test(value) ? '' : 'Z'}`).toLocaleDateString('pt-BR');
const situacao = (item) => (item.emAndamento ? 'Em prova' : item.etapasConcluidas === 3 ? 'Concluído' : `${item.etapasConcluidas} de 3 etapas`);

export default function AdminSimuladosEnemResumo() {
    const [resumo, setResumo] = useState(null);
    const [error, setError] = useState(false);
    const [retry, setRetry] = useState(0);
    useEffect(() => {
        const lifecycle = { active: true };
        adminSimuladosEnemApi.resumo().then((result) => {
            if (lifecycle.active) { setResumo(result); setError(false); }
        }).catch(() => lifecycle.active && setError(true));
        return () => { lifecycle.active = false; };
    }, [retry]);

    return (
        <section className="card border-0 shadow-sm mb-4" aria-label="Indicadores de simulados do Enem">
            <div className="card-body">
                <h2 className="h5 mb-1">Simulados do Enem</h2>
                <p className="small text-body-secondary">Tentativas do ano completo em “Simular o Enem” e simulados avulsos das provas do Enem.</p>
                {error ? <div className="alert alert-warning mb-0" role="alert">Não foi possível carregar os indicadores de simulados. <button type="button" className="btn btn-link btn-sm" onClick={() => setRetry((valor) => valor + 1)}>Tentar novamente</button></div>
                    : !resumo ? <p role="status">Carregando indicadores de simulados…</p> : <>
                        <div className="row g-3 mb-4">
                            {[['Anos iniciados', resumo.total], ['Usuários', resumo.usuarios], ['Em prova agora', resumo.emAndamento], ['Anos concluídos', resumo.concluidos], [`Iniciados em ${resumo.dias} dias`, resumo.recentes], ['Simulados avulsos', resumo.avulsos], [`Avulsos em ${resumo.dias} dias`, resumo.avulsosRecentes]].map(([label, value]) => (
                                <div className="col-6 col-md-3" key={label}><span className="small text-body-secondary d-block">{label}</span><strong className="fs-4">{numero(value)}</strong></div>
                            ))}
                        </div>
                        {resumo.total === 0 ? <p className="text-body-secondary mb-0">Ninguém começou um ano completo ainda.</p> : <>
                            <div className="row g-4 mb-4">
                                <div className="col-lg-6">
                                    <h3 className="h6">Por etapa</h3>
                                    <div className="table-responsive">
                                        <table className="table table-sm align-middle mb-0">
                                            <thead><tr><th scope="col">Etapa</th><th scope="col" className="text-end">Iniciadas</th><th scope="col" className="text-end">Concluídas</th></tr></thead>
                                            <tbody>{resumo.etapas.map((item) => <tr key={item.etapa}><td>{descreverEtapa(item.etapa).titulo}</td><td className="text-end">{numero(item.iniciadas)}</td><td className="text-end">{numero(item.concluidas)}</td></tr>)}</tbody>
                                        </table>
                                    </div>
                                </div>
                                <div className="col-lg-6">
                                    <h3 className="h6">Por ano do Enem</h3>
                                    <div className="table-responsive">
                                        <table className="table table-sm align-middle mb-0">
                                            <thead><tr><th scope="col">Ano</th><th scope="col" className="text-end">Iniciados</th><th scope="col" className="text-end">Concluídos</th></tr></thead>
                                            <tbody>{resumo.anos.map((item) => <tr key={item.ano}><td>{item.ano}</td><td className="text-end">{numero(item.tentativas)}</td><td className="text-end">{numero(item.concluidos)}</td></tr>)}</tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                            <h3 className="h6">Últimas tentativas</h3>
                            <div className="table-responsive">
                                <table className="table table-sm table-hover align-middle mb-0">
                                    <caption>Notas estimadas: áreas pela TRI e redação por IA.</caption>
                                    <thead><tr><th scope="col">Usuário</th><th scope="col">Enem</th><th scope="col">Início</th><th scope="col">Situação</th>{montarNotas(null).map((nota) => <th key={nota.chave} scope="col" className="text-end">{nota.nome}</th>)}<th scope="col" className="text-end">Média</th></tr></thead>
                                    <tbody>{resumo.ultimos.map((item) => (
                                        <tr key={item.id}>
                                            <td><strong>{item.usuarioNome || 'Usuário'}</strong><small className="d-block text-body-secondary">#{item.codigoUsuario}{item.usuarioEmail ? ` · ${item.usuarioEmail}` : ''}</small></td>
                                            <td>{item.ano}</td>
                                            <td className="text-nowrap">{data(item.created)}</td>
                                            <td className="text-nowrap">{situacao(item)}</td>
                                            {montarNotas(item).map((nota) => <td key={nota.chave} className="text-end">{formatarNota(nota.nota)}</td>)}
                                            <td className="text-end fw-semibold">{formatarNota(item.media)}</td>
                                        </tr>
                                    ))}</tbody>
                                </table>
                            </div>
                        </>}
                    </>}
            </div>
        </section>
    );
}
