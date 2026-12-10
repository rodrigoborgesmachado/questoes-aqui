import redacaoUfu from "../data/ufu/redacaoUfu.js";

export const essayMaxLength = 20000;
export const essayCriteria = [
  ["propostaTematica", "Proposta temática", 20],
  ["generoDiscurso", "Gênero do discurso", 20],
  ["leituraCompreensaoRepertorio", "Leitura, compreensão e repertório", 8],
  ["coesaoCoerencia", "Coesão e coerência", 20],
  ["convencoesEscrita", "Convenções da escrita", 12],
];
export function essayRequest({ process, proposal }, edition, text) {
  const material = edition?.[proposal.situation];
  if (!material?.command || !Array.isArray(material.prompt))
    throw new Error("Carregue os textos de apoio antes de enviar a redação.");
  const request = {
    tema: proposal.theme,
    generoTextual: proposal.genre,
    proposta: [...(edition.guidelines || []), material.command].join("\n\n"),
    textosMotivadores: essayMotivators(material.prompt),
    redacao: text,
  };
  if (!process.period || !request.redacao.trim())
    throw new Error("Escreva sua redação antes de pedir a correção.");
  if (request.redacao.length > essayMaxLength)
    throw new Error("A redação deve ter até 20.000 caracteres.");
  if (
    request.tema.length > 500 ||
    request.generoTextual.length > 200 ||
    request.proposta.length > 15000 ||
    !request.textosMotivadores.length ||
    request.textosMotivadores.length > 10 ||
    request.textosMotivadores.some(
      (value) => !value.trim() || value.length > 15000,
    ) ||
    request.textosMotivadores.join("").length > 30000
  )
    throw new Error("O material desta proposta excede os limites da correção.");
  return request;
}
const camelKeys = (value) =>
  Array.isArray(value)
    ? value.map(camelKeys)
    : value && typeof value === "object"
      ? Object.fromEntries(
          Object.entries(value).map(([key, item]) => [
            key[0].toLowerCase() + key.slice(1),
            camelKeys(item),
          ]),
        )
      : value;
const textList = (value) =>
  Array.isArray(value) &&
  value.every((item) => typeof item === "string" && item.trim());
const text = (value) => typeof value === "string" && !!value.trim();
export function normalizeEssayCorrection(payload) {
  const data = camelKeys(payload);
  const criteriaValid = essayCriteria.every(([key, , max]) => {
    const criterion = data?.criterios?.[key];
    return (
      Number.isInteger(criterion?.pontuacao) &&
      criterion.pontuacao >= 0 &&
      criterion.pontuacao <= max &&
      text(criterion.justificativa) &&
      textList(criterion.sugestoesMelhoria)
    );
  });
  const sum = criteriaValid
    ? essayCriteria.reduce(
        (total, [key]) => total + data.criterios[key].pontuacao,
        0,
      )
    : -1;
  if (
    !criteriaValid ||
    typeof data.anulada !== "boolean" ||
    data.notaMaxima !== 80 ||
    !Number.isInteger(data.notaTotal) ||
    data.notaTotal !== (data.anulada ? 0 : sum) ||
    !Number.isFinite(data.percentualAproveitamento) ||
    Math.abs(data.percentualAproveitamento - (data.notaTotal / 80) * 100) >
      0.011 ||
    !text(data.resumoGeral) ||
    !text(data.naturezaAvaliacao) ||
    !text(data.versaoMatriz) ||
    !textList(data.pontosPositivos) ||
    !textList(data.principaisPontosMelhorar) ||
    !textList(data.advertenciasLimitacoes) ||
    !Array.isArray(data.motivosAnulacao) ||
    data.anulada !== data.motivosAnulacao.length > 0 ||
    !data.motivosAnulacao.every(
      (item) =>
        item &&
        text(item.codigo) &&
        text(item.justificativa) &&
        text(item.trechoOriginal),
    ) ||
    !Array.isArray(data.errosIdentificados) ||
    !data.errosIdentificados.every(
      (item) =>
        item &&
        [
          item.trechoOriginal,
          item.correcaoSugerida,
          item.categoria,
          item.explicacao,
        ].every(text),
    )
  )
    throw new Error(
      "A correção retornou um formato inválido. Seu rascunho foi preservado; tente novamente mais tarde.",
    );
  return data;
}

export const propostasUfu = redacaoUfu.editions.flatMap((process) =>
  process.proposals.map((proposal) => ({ process, proposal,
    id: `${process.period}-situacao-${proposal.situation.toLowerCase()}` })));
export const redacaoUrl = (attempt) => `/redacao/ufu/${attempt.propostaId}?tentativa=${encodeURIComponent(attempt.id)}`;
export function essayMotivators(prompt) {
  return prompt.reduce((blocks, line) => {
    const image = line.match(/^!\[(.*)\]\((.*)\)$/);
    const text = image ? `Descrição da imagem: ${image[1]}` : line;
    if (line.startsWith("### ") || !blocks.length) blocks.push(text);
    else blocks[blocks.length - 1] += `\n${text}`;
    return blocks;
  }, []);
}
export function draftRequest(entry, edition, text, versao = 0) {
  const request = essayRequest(entry, edition, text.trim() ? text : "rascunho");
  return { instituicao: "ufu", exame: "vestibular", propostaId: entry.id,
    edicao: entry.process.period, situacao: entry.proposal.situation,
    tema: request.tema, generoTextual: request.generoTextual, proposta: request.proposta,
    textosMotivadores: request.textosMotivadores, texto: text, versao };
}
export function redacaoError(error) {
  const status = error?.response?.status;
  return ({
    400: "Revise o texto e o material da proposta antes de enviar.",
    403: "É necessária uma assinatura Premium ativa para escrever e corrigir redações.",
    404: "Esta tentativa não foi encontrada na sua conta.",
    409: "A tentativa mudou em outra aba ou está em correção. Atualize a tentativa para continuar.",
    429: "Aguarde um minuto antes de pedir outra correção.",
    502: "Não foi possível obter uma avaliação válida. Seu rascunho foi preservado.",
    503: "A correção está temporariamente indisponível. Seu rascunho foi preservado.",
    504: "A correção demorou mais que o esperado. Atualize a tentativa para conferir o resultado."
  })[status] || "Não foi possível concluir a operação. Confira sua conexão e tente novamente.";
}
