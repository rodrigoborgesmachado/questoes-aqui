const Icon = ({ name }) => <i className={`bi bi-${name}`} aria-hidden="true" />;

export function EssaySupport({ entry, edition }) {
  const material = edition[entry.proposal.situation];
  return (
    <div className="essay-support-content">
      <div className="essay-edition-top">
        <h2>Material de apoio</h2>
        <a
          className="text-link"
          href={entry.process.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          Caderno oficial <Icon name="box-arrow-up-right" />
        </a>
      </div>
      <h3>O que a proposta pede</h3>
      <p className="essay-command">{material.command}</p>
      <details>
        <summary>Orientações da edição</summary>
        <ul className="essay-list">
          {edition.guidelines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </details>
      <EssayLines lines={material.prompt} />
    </div>
  );
}

export const EssayLines = ({ lines }) =>
  lines
    .reduce((blocks, line) => {
      const last = blocks.at(-1);
      if (!line.startsWith("- ")) blocks.push(line);
      else if (Array.isArray(last)) last.push(line.slice(2));
      else blocks.push([line.slice(2)]);
      return blocks;
    }, [])
    .map((block, i) =>
      Array.isArray(block) ? (
        <ul key={i} className="essay-list">
          {block.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : (
        <EssayLine key={i} line={block} />
      ),
    );
const EssayLine = ({ line }) => {
  if (line.startsWith("### ")) return <h3>{line.slice(4)}</h3>;
  if (line.startsWith("#### ")) return <h4>{line.slice(5)}</h4>;
  if (line.startsWith("> "))
    return <p className="essay-source">{line.slice(2)}</p>;
  const image = line.match(/^!\[(.*)\]\((.*)\)$/);
  if (image)
    return (
      <img
        className="essay-image"
        src={image[2]}
        alt={image[1]}
        loading="lazy"
      />
    );
  return <p>{line}</p>;
};
