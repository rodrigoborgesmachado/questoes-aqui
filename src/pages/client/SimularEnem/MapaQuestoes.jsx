import './MapaQuestoes.css';

const descrever = (questao, atual) => [
    `Questão ${questao.posicao}`,
    questao.respondida ? 'respondida' : 'em branco',
    questao.revisar && 'marcada para revisar',
    atual && 'questão atual',
].filter(Boolean).join(', ');

export default function MapaQuestoes({ areas, indice, disabled, onIr }) {
    return (
        <nav aria-label="Mapa de questões">
            {areas.map((area) => (
                <section key={area.area} className="mb-4" aria-label={area.nome}>
                    <div className="d-flex flex-wrap justify-content-between gap-2 mb-2">
                        <h3 className="h6 mb-0">{area.nome}</h3>
                        <span className="small text-body-secondary">{area.questoes.filter((item) => item.respondida).length} de {area.questoes.length}</span>
                    </div>
                    <div className="mapa-questoes-grade">
                        {area.questoes.map((questao) => {
                            const atual = questao.indice === indice;
                            return (
                                <button key={questao.codigoQuestao} type="button" className={`btn btn-sm mapa-questoes-item ${questao.respondida ? 'btn-primary' : 'btn-outline-secondary'} ${atual ? 'is-atual' : ''}`} aria-label={descrever(questao, atual)} aria-current={atual ? 'true' : undefined} disabled={disabled} onClick={() => onIr(questao.indice)}>
                                    {questao.posicao}
                                    {questao.revisar && <span className="badge rounded-circle text-bg-warning mapa-questoes-revisar" aria-hidden="true"><i className="bi bi-bookmark-fill"></i></span>}
                                </button>
                            );
                        })}
                    </div>
                </section>
            ))}
            <ul className="list-unstyled small text-body-secondary d-flex flex-wrap gap-3 mb-0">
                <li><i className="bi bi-square-fill text-app-primary me-1" aria-hidden="true"></i>Respondida</li>
                <li><i className="bi bi-square me-1" aria-hidden="true"></i>Em branco</li>
                <li><i className="bi bi-bookmark-fill text-warning me-1" aria-hidden="true"></i>Para revisar</li>
            </ul>
        </nav>
    );
}
