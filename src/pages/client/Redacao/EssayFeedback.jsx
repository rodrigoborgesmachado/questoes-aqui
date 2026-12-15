import { essayCriteria } from "../../../utils/redacao";
const Icon = ({ name }) => <i className={`bi bi-${name}`} aria-hidden="true" />;
export function EssayFeedback({ correction, criterios = essayCriteria }) {
  const c = correction;
  return (
    <section className="essay-feedback mt-4" aria-label="Avaliação da redação">
      <div className="content-card essay-feedback-overview">
        <div>
          <span className="eyebrow">UM NOVO OLHAR PARA SUA ESCRITA</span>
          <h2>Sua avaliação por IA</h2>
          <p>{c.resumoGeral}</p>
          <p className="small text-body-secondary mb-0">
            {c.naturezaAvaliacao}
          </p>
        </div>
        <div className="essay-score">
          <strong>
            {c.notaTotal}
            <small> / {c.notaMaxima}</small>
          </strong>
          <span>nota estimada</span>
        </div>
      </div>
      {c.anulada && (
        <div className="alert alert-warning mt-3">
          <h3>Esta tentativa foi anulada na avaliação</h3>
          {c.motivosAnulacao.map((reason, i) => (
            <div key={i}>
              <p>{reason.justificativa}</p>
              <blockquote>{reason.trechoOriginal}</blockquote>
            </div>
          ))}
        </div>
      )}
      <div className="essay-criteria-feedback">
        {criterios.map(([key, label, max]) => {
          const item = c.criterios[key];
          return (
            <article className="content-card" key={key}>
              <div className="essay-edition-top">
                <h3>{label}</h3>
                <strong>
                  {item.pontuacao} / {max}
                </strong>
              </div>
              <p>{item.justificativa}</p>
              {item.sugestoesMelhoria.length > 0 && (
                <ul>
                  {item.sugestoesMelhoria.map((suggestion, i) => (
                    <li key={i}>{suggestion}</li>
                  ))}
                </ul>
              )}
            </article>
          );
        })}
      </div>
      <div className="essay-feedback-columns">
        <FeedbackList
          title="O que você fez bem"
          items={c.pontosPositivos}
          icon="check-circle"
        />
        <FeedbackList
          title="Prioridades para a próxima versão"
          items={c.principaisPontosMelhorar}
          icon="signpost-split"
        />
      </div>
      {c.errosIdentificados.length > 0 && (
        <article className="content-card mt-3">
          <h3>Ajustes no seu texto</h3>
          <div className="essay-errors">
            {c.errosIdentificados.map((item, i) => (
              <div key={i}>
                <span className="badge-soft">{item.categoria}</span>
                <p className="essay-original">
                  <strong>Seu trecho:</strong> {item.trechoOriginal}
                </p>
                <p>
                  <strong>Sugestão:</strong> {item.correcaoSugerida}
                </p>
                <p className="small text-body-secondary">{item.explicacao}</p>
              </div>
            ))}
          </div>
        </article>
      )}
      {c.advertenciasLimitacoes.length > 0 && (
        <details className="content-card mt-3">
          <summary>Sobre esta avaliação e suas limitações</summary>
          <ul className="mt-3">
            {c.advertenciasLimitacoes.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
          <small>Matriz de avaliação: {c.versaoMatriz}</small>
        </details>
      )}
    </section>
  );
}
function FeedbackList({ title, items, icon }) {
  if (!items.length) return null;
  return (
    <article className="content-card">
      <h3>
        <Icon name={icon} /> {title}
      </h3>
      <ul>
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </article>
  );
}
