import { Link } from 'react-router-dom';
import { SISU } from './calendarioSisu';

const LINKS = [
    ['/sisu/notas-de-corte', 'Ver notas de corte'],
    ['/sisu/calculadora-enem', 'Calcular a média com pesos'],
    ['/sisu/comparar', 'Comparar minha nota com o corte'],
    ['/enem/como-a-nota-e-calculada', 'Como a nota do Enem é calculada'],
];

export default function DuvidasSisu({ pagina, duvidas }) {
    return (
        <>
            <section className="card border-0 shadow-sm" aria-labelledby="sisu-datas">
                <div className="card-body p-4">
                    <h2 id="sisu-datas" className="h5 mb-3">Datas do Sisu {SISU.ano}</h2>
                    <dl className="row g-3 mb-3">
                        {SISU.datas.map(([nome, data]) => (
                            <div key={nome} className="col-sm-6 col-lg-3">
                                <dt className="small fw-normal text-body-secondary">{nome}</dt>
                                <dd className="fw-semibold mb-0">{data}</dd>
                            </div>
                        ))}
                    </dl>
                    <p className="small text-body-secondary mb-0">A matrícula segue o edital de cada instituição. As datas podem mudar: <a href={SISU.url} target="_blank" rel="noopener noreferrer">confira no site do Sisu, do MEC<i className="bi bi-box-arrow-up-right ms-1" aria-hidden="true"></i></a>.</p>
                </div>
            </section>

            <section aria-labelledby="sisu-duvidas">
                <h2 id="sisu-duvidas" className="h5 mb-3">Dúvidas comuns</h2>
                {duvidas.map((item) => (
                    <div key={item.title} className="mb-3">
                        <h3 className="h6 mb-1">{item.title}</h3>
                        <p className="text-body-secondary mb-0">{item.text}</p>
                    </div>
                ))}
                <div className="d-flex flex-wrap gap-2">
                    {LINKS.filter(([path]) => path !== pagina).map(([path, label]) => <Link key={path} to={path} className="btn btn-outline-primary btn-sm">{label}</Link>)}
                </div>
            </section>
        </>
    );
}
