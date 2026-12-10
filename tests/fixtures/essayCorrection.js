const criterion = (pontuacao) => ({
  pontuacao,
  justificativa:
    "O texto atende ao critério, com espaço para desenvolver os argumentos.",
  sugestoesMelhoria: [
    "Explique melhor a relação entre a causa e a consequência.",
  ],
});
export const essayCorrection = {
  notaTotal: 65,
  notaMaxima: 80,
  percentualAproveitamento: 81.25,
  anulada: false,
  motivosAnulacao: [],
  criterios: {
    propostaTematica: criterion(20),
    generoDiscurso: criterion(15),
    leituraCompreensaoRepertorio: criterion(6),
    coesaoCoerencia: criterion(15),
    convencoesEscrita: criterion(9),
  },
  errosIdentificados: [
    {
      trechoOriginal: "Os livro transforma vidas.",
      correcaoSugerida: "Os livros transformam vidas.",
      categoria: "Concordância",
      explicacao: "O substantivo e o verbo devem concordar no plural.",
    },
  ],
  pontosPositivos: ["Posicionamento claro."],
  principaisPontosMelhorar: ["Desenvolver argumentos."],
  resumoGeral: "O texto apresenta uma defesa clara do acesso à leitura.",
  advertenciasLimitacoes: [
    "A avaliação de linhas manuscritas não se aplica ao texto digitado.",
  ],
  versaoMatriz: "ufu-dirps-52-2026-2027-2-v1",
  naturezaAvaliacao: "Estimativa pedagógica; não é uma nota oficial da UFU.",
};
