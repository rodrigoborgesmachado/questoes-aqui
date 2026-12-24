import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import Seo from '../../../components/common/Seo/Seo';
import redacaoEnem from '../../../data/enem/redacaoEnem';
import simuladosEnemApi from '../../../services/apiServices/simuladosEnemApi';
import { formatarNota } from '../../../utils/simuladoEnem';

const passos = [
    { icon: 'bi-calendar-event', title: 'Os dois dias de prova', text: 'As questões oficiais na ordem do caderno que você escolher, com o tempo do Enem daquele ano.' },
    { icon: 'bi-pen', title: 'A redação do ano', text: 'O mesmo tema e os textos motivadores da prova, com uma nota estimada em cada competência.' },
    { icon: 'bi-graph-up', title: 'Sua nota estimada', text: 'As quatro áreas calculadas pela TRI com os parâmetros do Inep, a redação e a média geral.' },
];

export default function SimularEnemPage() {
    const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
    const [anos, setAnos] = useState(null);
    const [tentativas, setTentativas] = useState([]);
    const [error, setError] = useState(false);
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        let active = true;
        simuladosEnemApi.anos().then((lista) => active && setAnos(lista)).catch(() => active && setError(true));
        return () => { active = false; };
    }, [retry]);

    useEffect(() => {
        if (!isAuthenticated) return undefined;
        let active = true;
        simuladosEnemApi.listar().then((lista) => active && setTentativas(lista)).catch(() => {});
        return () => { active = false; };
    }, [isAuthenticated]);

    const situacao = (ano) => {
        const atual = tentativas.find((item) => item.ano === ano);
        if (!atual) return null;
        const prontas = atual.etapas.filter((item) => item.situacao === 'concluida').length;
        if (atual.concluido) return 'Concluído';
        if (atual.etapas.some((item) => item.situacao === 'andamento')) return 'Prova em andamento';
        return prontas > 0 ? `${prontas} de 3 etapas` : null;
    };

    return (
        <>
            <Seo title="Simular o Enem" description="Faça o Enem completo de um ano anterior: os dois dias de prova, a redação e a nota estimada por área, com a média geral." />
            <div className="mb-4">
                <h1 className="h3 mb-1">Simular o Enem</h1>
                <p className="text-body-secondary mb-0">Escolha um ano, faça os dois dias e a redação quando quiser e veja a sua nota estimada.</p>
            </div>
            <div className="row g-3 mb-4">
                {passos.map((passo) => (
                    <div key={passo.title} className="col-md-4">
                        <div className="card border-0 shadow-sm h-100">
                            <div className="card-body">
                                <span className="client-icon-circle mb-2"><i className={`bi ${passo.icon}`} aria-hidden="true"></i></span>
                                <h2 className="h6 mb-1">{passo.title}</h2>
                                <p className="small text-body-secondary mb-0">{passo.text}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <h2 className="h5 mb-3">Escolha o ano</h2>
            {error && <div className="alert alert-danger" role="alert">Não foi possível carregar os anos. <button type="button" className="btn btn-link p-0" onClick={() => { setError(false); setRetry((valor) => valor + 1); }}>Tentar novamente</button></div>}
            {!anos && !error && <p role="status">Carregando os anos…</p>}
            <div className="row g-3">
                {(anos || []).map(({ ano }) => {
                    const status = situacao(ano);
                    return (
                        <div key={ano} className="col-md-6 col-xl-4">
                            <Link to={`/enem/simular/${ano}`} className="card border-0 shadow-sm h-100 text-decoration-none client-action-card">
                                <div className="card-body">
                                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                                        <h3 className="h5 mb-0">Enem {ano}</h3>
                                        {status && <span className="badge rounded-pill bg-body-secondary text-body border">{status}</span>}
                                    </div>
                                    <p className="small text-body-secondary mb-0">Redação: {redacaoEnem.editions.find((item) => item.period === String(ano))?.proposals[0].theme}</p>
                                </div>
                            </Link>
                        </div>
                    );
                })}
            </div>
            <div className="alert alert-light border d-flex flex-wrap align-items-center justify-content-between gap-2 mt-4 mb-0">
                <span><i className="bi bi-mortarboard me-2" aria-hidden="true"></i>Vai prestar o Enem? Prepare-se com o Aprova ENEM.</span>
                <a href="https://aprova-enem.sunsalesystem.com.br/?utm_source=questoesaqui&utm_medium=simular" target="_blank" rel="noopener noreferrer" className="btn btn-outline-primary btn-sm">Conhecer o Aprova ENEM<i className="bi bi-box-arrow-up-right ms-2" aria-hidden="true"></i></a>
            </div>
            <p className="small text-body-secondary mt-4 mb-0">As notas são estimativas, sem vínculo com o Inep. Cada área costuma ficar entre {formatarNota(300)} e {formatarNota(900)}, e a redação vai de 0 a 1000. Fazer as provas é exclusivo do Premium. <Link to="/enem/como-a-nota-e-calculada">Veja como a nota é calculada</Link>.</p>
        </>
    );
}
