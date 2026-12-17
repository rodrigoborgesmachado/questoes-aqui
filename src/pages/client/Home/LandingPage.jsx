import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import PlanosLink from '../../../components/client/Assinatura/PlanosLink';
import PremiumPreco from '../../../components/client/Assinatura/PremiumPreco';
import PremiumSelo from '../../../components/client/Assinatura/PremiumSelo';
import PremiumVantagens from '../../../components/client/Assinatura/PremiumVantagens';
import Seo from '../../../components/common/Seo/Seo';
import { ehApp } from '../../../services/plataforma';
import { planoGratuito } from '../../../utils/premiumVantagens';
import './LandingPage.css';

const studySteps = [
    { icon: 'bi-search', title: 'Encontre seu ponto de partida', text: 'Explore questões e provas anteriores. Filtre por matéria, banca ou tipo de prova para escolher o que estudar.' },
    { icon: 'bi-pencil-square', title: 'Transforme teoria em tentativa', text: 'Com sua conta, responda no modo de prática ou, no Premium, escolha uma prova para treinar com cronômetro.' },
    { icon: 'bi-arrow-repeat', title: 'Use cada resposta para revisar', text: 'Confira seus acertos, retome as questões do histórico e volte aos conteúdos em que ficou com dúvida.' },
];

const goals = [
    { icon: 'bi-lightning-charge', title: 'ENEM', text: 'Leve a revisão para a prática com questões de edições anteriores do exame.', to: '/praticar?tipo=ENEM&randon=true', action: 'Praticar ENEM' },
    { icon: 'bi-bullseye', title: 'IFTM', text: 'Conheça o estilo das questões e pratique para o processo seletivo do instituto.', to: '/praticar?tipo=IFTM&randon=true', action: 'Praticar IFTM' },
    { icon: 'bi-journal-text', title: 'Outras provas e vestibulares', text: 'Explore o acervo para encontrar provas e assuntos que fazem parte da sua preparação.', to: '/provas', action: 'Conhecer o acervo' },
];

const enemResults = [
    { icon: 'bi-graph-up', title: 'Nota por área pela TRI', text: 'Linguagens, Ciências Humanas, Ciências da Natureza e Matemática, com os parâmetros divulgados pelo Inep.' },
    { icon: 'bi-pen', title: 'Redação por competência', text: 'O tema daquele ano, com os textos motivadores e uma nota estimada por IA em cada uma das cinco competências.' },
    { icon: 'bi-calculator', title: 'Média geral', text: 'Ao concluir as três etapas, você vê a média das cinco notas e pode usá-las na calculadora do Sisu.' },
];

const benefits = [
    { icon: 'bi-pen', title: 'Treine redação para o Enem e a UFU', premium: true, text: 'Escreva a partir de propostas de anos anteriores com textos motivadores, receba avaliação por IA e acompanhe cada tentativa no histórico.' },
    { icon: 'bi-bar-chart', title: 'Enxergue seu aproveitamento', text: 'Consulte os acertos e erros registrados e o desempenho por matéria quando houver dados disponíveis.' },
    { icon: 'bi-clock-history', title: 'Tenha um histórico para revisitar', text: 'Volte às suas respostas e refaça uma questão para conferir se o conteúdo ficou mais claro.' },
    { icon: 'bi-stopwatch', title: 'Treine em modo simulado', premium: true, text: 'Resolva uma sequência de questões com cronômetro e consulte o resultado ao finalizar.' },
];

const questions = [
    { title: 'Posso treinar redação para o Enem e a UFU?', text: 'Sim. O Premium inclui propostas de edições anteriores do Enem e do vestibular da UFU, textos de apoio e correção por IA com estimativa de nota e sugestões por critério. Rascunhos e correções ficam na sua conta. A avaliação é uma estimativa, sem vínculo com o Inep ou a UFU.' },
    { title: 'Posso explorar sem criar uma conta?', text: 'Sim. Você pode consultar questões, provas e notas de corte do Sisu, além de usar a calculadora de média para o Sisu, sem login. Para praticar com registro de respostas e acompanhar seu histórico, crie uma conta grátis ou entre na plataforma. Os simulados fazem parte do Premium.' },
    { title: 'O Questões Aqui é gratuito?', text: 'Sim. Com a conta gratuita, você responde até 20 questões por dia, com anúncios e prévia dos comentários. O Premium libera questões ilimitadas, o Enem completo com nota estimada, redação Enem e UFU com correção por IA, simulados, comentários completos, aulas por prova e remove os anúncios.' },
    { title: 'Qual é a diferença entre prática e simulado?', text: 'Na prática, você confere a alternativa correta depois de responder cada questão. No simulado, resolve uma sequência com cronômetro e consulta o resultado ao finalizar. Escolha o modo de acordo com o objetivo da sua sessão. O simulado faz parte do Premium.' },
    { title: 'Como acompanho minha evolução?', text: 'Com sua conta, suas respostas ficam no histórico. A tela inicial e a página de desempenho mostram os resultados disponíveis, incluindo acertos, erros e aproveitamento por matéria, para ajudar a decidir o que revisar.' },
    { title: 'As notas de corte e a calculadora garantem aprovação?', text: 'Não. As notas de corte são referências históricas da base consultada. A calculadora aplica os pesos às notas informadas, sem calcular a TRI. Confira os critérios e os pesos da edição desejada nos documentos oficiais da instituição.' },
    { title: 'O Questões Aqui é um site oficial do Sisu, do ENEM ou do IFTM?', text: 'Não. O Questões Aqui é uma plataforma educacional da SunSale System. Para datas, regras, inscrições e conteúdos oficiais, consulte o Inep ou a instituição responsável pelo processo seletivo.' },
];

const DemoQuestion = () => {
    const [selected, setSelected] = useState(null);
    const answered = selected !== null;

    return (
        <div className="landing-demo" aria-labelledby="landing-demo-title">
            <div className="d-flex justify-content-between align-items-center gap-3 mb-4">
                <span className="landing-kicker mb-0"><i className="bi bi-pencil-square me-2" aria-hidden="true"></i>Experimente a ideia</span>
                <span className="landing-demo-tag">Demonstração</span>
            </div>
            <p className="small text-body-secondary mb-2">Matemática · Porcentagem</p>
            <h2 id="landing-demo-title" className="h5 mb-3">Um pequeno treino para começar</h2>
            <fieldset className="border-0 p-0 m-0">
                <legend className="landing-demo-question">Uma turma tem 40 estudantes. Se 25% vão à escola de bicicleta, quantos estudantes usam bicicleta?</legend>
                <div className="landing-demo-options">
                    {[8, 10, 15, 20].map((value, index) => (
                        <button
                            key={value}
                            type="button"
                            className={`landing-demo-option ${answered && value === 10 ? 'is-correct' : ''} ${selected === value && value !== 10 ? 'is-wrong' : ''}`}
                            aria-label={`Alternativa ${String.fromCharCode(65 + index)}: ${value} estudantes${answered && value === 10 ? ', resposta correta' : ''}`}
                            aria-pressed={selected === value}
                            disabled={answered}
                            onClick={() => setSelected(value)}
                        >
                            <span className="landing-option-letter" aria-hidden="true">{String.fromCharCode(65 + index)}</span>
                            <span>{value} estudantes</span>
                            {answered && value === 10 && <i className="bi bi-check-circle-fill ms-auto" aria-hidden="true"></i>}
                        </button>
                    ))}
                </div>
            </fieldset>
            <div className="landing-demo-feedback" role="status" aria-live="polite" aria-atomic="true">
                {answered ? (
                    <div className="pt-3">
                        <strong className={selected === 10 ? 'text-success' : 'text-body'}>{selected === 10 ? 'Isso mesmo!' : 'Vamos conferir o raciocínio?'}</strong>
                        <p className="small text-body-secondary mt-1 mb-2">25% é um quarto do total. Então, 40 ÷ 4 = 10 estudantes.</p>
                        <button type="button" className="btn btn-link btn-sm p-0" onClick={() => setSelected(null)}>Refazer demonstração<i className="bi bi-arrow-counterclockwise ms-2" aria-hidden="true"></i></button>
                    </div>
                ) : <p className="small text-body-secondary pt-3 mb-0"><i className="bi bi-hand-index me-2" aria-hidden="true"></i>Escolha uma alternativa para conferir a resposta.</p>}
            </div>
            <p className="landing-demo-disclaimer small mb-0">Questão ilustrativa. Esta demonstração não salva resultados no seu histórico.</p>
        </div>
    );
};

const LandingPage = () => (
    <div className="landing-page">
        <Seo description="Estude com questões de provas reais do ENEM, vestibulares e concursos. Explore o acervo, pratique no seu ritmo e, com o Premium, faça simulados no Questões Aqui." />
        <section className="landing-hero" aria-labelledby="landing-title">
            <div className="landing-hero-copy">
                <p className="landing-kicker"><i className="bi bi-mortarboard me-2" aria-hidden="true"></i>ENEM, vestibulares e processos seletivos</p>
                <h1 id="landing-title">Transforme seu estudo <span>em prática.</span></h1>
                <p className="landing-lead">Uma questão de cada vez, um passo a mais na sua preparação.</p>
                <p className="text-body-secondary mb-4">Explore provas reais, teste o que você aprendeu e use seus resultados para escolher o que revisar. No seu ritmo, de onde estiver.</p>
                <div className="d-flex flex-wrap gap-2 mb-3">
                    <Link to="/criar-conta" className="btn btn-primary px-4 py-2">Criar minha conta grátis<i className="bi bi-arrow-right ms-2" aria-hidden="true"></i></Link>
                    <Link to="/questoes" className="btn btn-outline-secondary px-4 py-2">Explorar questões</Link>
                </div>
                <p className="small text-body-secondary mb-0"><i className="bi bi-unlock me-2" aria-hidden="true"></i>Consulte questões e provas sem login.</p>
            </div>
            <DemoQuestion />
        </section>

        <ul className="landing-highlights" aria-label="Recursos da plataforma">
            <li><i className="bi bi-journals" aria-hidden="true"></i>Questões de provas reais</li>
            <li><i className="bi bi-stopwatch" aria-hidden="true"></i>Simulados com cronômetro no Premium</li>
            <li><i className="bi bi-graph-up-arrow" aria-hidden="true"></i>Seu progresso em um só lugar</li>
        </ul>

        <section className="landing-section" aria-labelledby="landing-how-title">
            <div className="landing-section-heading">
                <p className="landing-kicker">Da primeira tentativa à próxima revisão</p>
                <h2 id="landing-how-title">Uma rotina de estudo que começa com um passo simples.</h2>
                <p className="text-body-secondary mb-0">Escolha um assunto, faça sua tentativa e descubra o que merece mais atenção.</p>
            </div>
            <ol className="landing-steps">
                {studySteps.map((step, index) => (
                    <li key={step.title}>
                        <div className="d-flex align-items-center justify-content-between mb-3"><span className="landing-step-number">0{index + 1}</span><i className={`bi ${step.icon} fs-4 text-app-primary`} aria-hidden="true"></i></div>
                        <h3 className="h5 mb-2">{step.title}</h3>
                        <p className="text-body-secondary mb-0">{step.text}</p>
                    </li>
                ))}
            </ol>
        </section>

        {!ehApp() && (
            <section className="landing-section" aria-labelledby="landing-premium-title">
                <div className="landing-section-heading">
                    <p className="landing-kicker"><i className="bi bi-gem me-2" aria-hidden="true"></i>Gratuito ou Premium</p>
                    <h2 id="landing-premium-title">Comece grátis. Vá além quando quiser.</h2>
                    <p className="text-body-secondary mb-0">A conta gratuita já permite praticar todos os dias. O Premium completa a sua preparação.</p>
                </div>
                <div className="row g-3">
                    <div className="col-lg-5">
                        <div className="card h-100">
                            <div className="card-body p-4 d-flex flex-column">
                                <h3 className="h5 mb-3">Gratuito</h3>
                                <ul className="list-unstyled small mb-4">
                                    {planoGratuito.map((item) => <li key={item} className="d-flex gap-2 mb-2"><i className="bi bi-check2 text-app-primary" aria-hidden="true"></i>{item}</li>)}
                                </ul>
                                <Link to="/criar-conta" className="btn btn-outline-primary align-self-start mt-auto">Criar conta grátis</Link>
                            </div>
                        </div>
                    </div>
                    <div className="col-lg-7">
                        <div className="card h-100 border-primary">
                            <div className="card-body p-4 d-flex flex-column">
                                <h3 className="h5 mb-3"><i className="bi bi-gem text-app-primary me-2" aria-hidden="true"></i>Premium</h3>
                                <PremiumVantagens />
                                <p className="small text-body-secondary mt-3">Também inclui simulados com cronômetro e aulas dos temas que mais caem em cada prova.</p>
                                <PremiumPreco className="mb-3" />
                                <PlanosLink className="btn btn-primary align-self-start mt-auto">Conhecer os planos</PlanosLink>
                            </div>
                        </div>
                    </div>
                </div>
                <p className="small text-body-secondary mt-3 mb-0">As notas do Enem e da redação são estimativas, sem vínculo com o Inep ou a UFU.</p>
            </section>
        )}

        <section className="landing-section" aria-labelledby="landing-review-title">
            <div className="landing-section-heading">
                <p className="landing-kicker">Revisão com exemplos resolvidos</p>
                <h2 id="landing-review-title">Entenda o caminho até a resposta.</h2>
                <p className="text-body-secondary mb-0">Exemplos autorais para treinar raciocínios que você pode aplicar em outras questões. Leia a pergunta, tente resolver e depois confira a explicação.</p>
            </div>
            <div className="row g-3">
                <article className="col-md-4">
                    <div className="card h-100 p-4">
                        <h3 className="h5">Porcentagem: cuidado com a base</h3>
                        <p>Um livro de R$ 80 recebe desconto de 20%. Depois, o preço com desconto aumenta 20%. Ele volta a custar R$ 80?</p>
                        <p><strong>Resolução:</strong> o desconto é 0,20 × 80 = R$ 16, então o livro passa a custar R$ 64. O aumento incide sobre esse novo valor: 0,20 × 64 = R$ 12,80. O preço final é R$ 76,80.</p>
                        <p className="text-body-secondary mb-0">Percentuais iguais não se anulam quando as bases mudam. Outra forma de calcular é 80 × 0,80 × 1,20 = 76,80.</p>
                    </div>
                </article>
                <article className="col-md-4">
                    <div className="card h-100 p-4">
                        <h3 className="h5">Proporção: identifique a relação</h3>
                        <p>Três impressoras iguais imprimem um lote em 12 minutos. Quanto tempo seis impressoras levam para imprimir o mesmo lote, mantendo o ritmo?</p>
                        <p><strong>Resolução:</strong> dobrar o número de impressoras reduz o tempo pela metade. O trabalho total corresponde a 3 × 12 = 36 impressora-minutos. Dividindo por seis, temos 36 ÷ 6 = 6 minutos.</p>
                        <p className="text-body-secondary mb-0">A relação é inversamente proporcional. Antes de montar uma regra de três, pense se aumentar uma grandeza faz a outra aumentar ou diminuir.</p>
                    </div>
                </article>
                <article className="col-md-4">
                    <div className="card h-100 p-4">
                        <h3 className="h5">Leitura: conclusão ou possibilidade?</h3>
                        <p>Leia: “Alguns estudantes da turma estudam à noite.” É possível concluir que todos os estudantes da turma estudam à noite?</p>
                        <p><strong>Resolução:</strong> não. A frase informa que há estudantes que estudam à noite, mas não diz se isso vale para a turma inteira. Também não permite concluir que os demais estudam de manhã.</p>
                        <p className="text-body-secondary mb-0">Separe o que o texto afirma do que apenas seria possível. Termos como “alguns”, “todos” e “nenhum” mudam o alcance de uma afirmação.</p>
                    </div>
                </article>
            </div>
            <p className="text-body-secondary mt-3 mb-0">Ao revisar um erro, registre o motivo: conteúdo que faltou, cálculo, leitura ou tempo. Refaça a questão sem olhar a solução e procure outra do mesmo assunto em <Link to="/questoes">questões</Link> para verificar se consegue aplicar o raciocínio.</p>
        </section>

        <section className="landing-section" aria-labelledby="landing-goals-title">
            <div className="landing-section-heading">
                <p className="landing-kicker">Seu objetivo, seu ritmo</p>
                <h2 id="landing-goals-title">Encontre um treino para a sua preparação.</h2>
                <p className="text-body-secondary mb-0">Explore o acervo livremente. Entre na sua conta quando quiser começar a responder.</p>
            </div>
            <div className="row g-3">
                {goals.map((goal) => (
                    <div key={goal.title} className="col-md-4">
                        <Link to={goal.to} className="landing-goal h-100">
                            <span className="client-icon-circle mb-4"><i className={`bi ${goal.icon} fs-5`} aria-hidden="true"></i></span>
                            <h3 className="h5 mb-2">{goal.title}</h3>
                            <p className="text-body-secondary mb-4">{goal.text}</p>
                            <span className="landing-goal-action mt-auto">{goal.action}<i className="bi bi-arrow-right" aria-hidden="true"></i></span>
                        </Link>
                    </div>
                ))}
            </div>
        </section>

        <section className="landing-progress-section" aria-labelledby="landing-enem-title">
            <div>
                <p className="landing-kicker">Simular o Enem</p>
                <h2 id="landing-enem-title">Faça o Enem completo e veja sua nota estimada.</h2>
                <p className="text-body-secondary mb-4">Escolha um ano, resolva os dois dias com o tempo da prova e escreva a redação. Cada etapa pode ficar para um dia diferente. Fazer as provas é exclusivo do Premium.</p>
                <Link to="/enem/simular" className="btn btn-primary px-4 py-2">Simular o Enem<i className="bi bi-arrow-right ms-2" aria-hidden="true"></i></Link>
                <p className="small text-body-secondary mt-3 mb-0">As notas são estimativas, sem vínculo com o Inep. <Link to="/enem/como-a-nota-e-calculada">Veja como a nota é calculada</Link>.</p>
            </div>
            <div className="landing-benefits">
                {enemResults.map((item) => (
                    <div key={item.title} className="d-flex gap-3">
                        <span className="client-icon-circle flex-shrink-0"><i className={`bi ${item.icon} fs-5`} aria-hidden="true"></i></span>
                        <div><h3 className="h6 mb-1">{item.title}</h3><p className="small text-body-secondary mb-0">{item.text}</p></div>
                    </div>
                ))}
            </div>
        </section>

        <section className="landing-progress-section" aria-labelledby="landing-sisu-title">
            <div>
                <p className="landing-kicker">Da prática ao planejamento</p>
                <h2 id="landing-sisu-title">Olhe também para o seu próximo passo no Sisu.</h2>
                <p className="text-body-secondary mb-0">Explore o histórico de notas de corte e simule sua média ponderada do ENEM. Duas ferramentas para organizar sua preparação, abertas para consulta sem login.</p>
            </div>
            <div className="landing-benefits">
                <div className="d-flex gap-3">
                    <span className="client-icon-circle flex-shrink-0"><i className="bi bi-mortarboard fs-5" aria-hidden="true"></i></span>
                    <div><h3 className="h6 mb-2">Conheça as notas de corte</h3><p className="small text-body-secondary mb-2">Pesquise por instituição e curso e compare os anos e as modalidades disponíveis na base.</p><Link to="/sisu/notas-de-corte" className="small fw-semibold">Consultar notas do Sisu<i className="bi bi-arrow-right ms-2" aria-hidden="true"></i></Link></div>
                </div>
                <div className="d-flex gap-3">
                    <span className="client-icon-circle flex-shrink-0"><i className="bi bi-calculator fs-5" aria-hidden="true"></i></span>
                    <div><h3 className="h6 mb-2">Calcule sua média para o Sisu</h3><p className="small text-body-secondary mb-2">Informe seus pesos ou utilize os valores cadastrados para cursos da UFU. O resultado é uma simulação de média ponderada.</p><Link to="/sisu/calculadora-enem" className="small fw-semibold">Abrir a calculadora<i className="bi bi-arrow-right ms-2" aria-hidden="true"></i></Link></div>
                </div>
            </div>
        </section>

        <section className="landing-progress-section" aria-labelledby="landing-progress-title">
            <div>
                <p className="landing-kicker">Muito além de contar acertos</p>
                <h2 id="landing-progress-title">Saiba o que merece sua próxima revisão.</h2>
                <p className="text-body-secondary mb-4">Com uma conta, suas tentativas deixam de ficar soltas. Consulte o que já respondeu e use o histórico para planejar o próximo treino.</p>
                <Link to="/criar-conta" className="fw-semibold">Quero acompanhar meu progresso<i className="bi bi-arrow-right ms-2" aria-hidden="true"></i></Link>
            </div>
            <div className="landing-benefits">
                {benefits.map((benefit) => (
                    <div key={benefit.title} className="d-flex gap-3">
                        <span className="client-icon-circle flex-shrink-0"><i className={`bi ${benefit.icon} fs-5`} aria-hidden="true"></i></span>
                        <div><h3 className="h6 mb-1">{benefit.title}{benefit.premium && <> <PremiumSelo /></>}</h3><p className="small text-body-secondary mb-0">{benefit.text}</p></div>
                    </div>
                ))}
            </div>
        </section>

        <section className="landing-about" aria-labelledby="landing-about-title">
            <div>
                <p className="landing-kicker">Tecnologia a serviço do aprendizado</p>
                <h2 id="landing-about-title" className="h4">Um projeto do ecossistema SunSale System.</h2>
                <p className="text-body-secondary mb-2">O Questões Aqui é uma plataforma educacional feita para aproximar o conteúdo da prática, com organização, histórico e acompanhamento dos estudos.</p>
                <Link to="/sobre" className="small fw-semibold">Conheça o Questões Aqui<i className="bi bi-arrow-right ms-2" aria-hidden="true"></i></Link>
            </div>
        </section>

        <section className="landing-section landing-faq" aria-labelledby="landing-faq-title">
            <div className="landing-section-heading">
                <p className="landing-kicker">Antes de começar</p>
                <h2 id="landing-faq-title">Dúvidas que podem estar por aí.</h2>
            </div>
            {questions.map((question) => (
                <details key={question.title}>
                    <summary>{question.title}<i className="bi bi-chevron-down" aria-hidden="true"></i></summary>
                    <p className="text-body-secondary">{question.text}</p>
                </details>
            ))}
            <p className="small text-body-secondary mt-3 mb-0">Ficou com outra dúvida? <Link to="/contato">Fale com a gente.</Link></p>
        </section>

        <section className="landing-cta" aria-labelledby="landing-cta-title">
            <i className="bi bi-mortarboard fs-1 text-app-primary mb-3" aria-hidden="true"></i>
            <h2 id="landing-cta-title">Seu próximo treino pode começar agora.</h2>
            <p className="text-body-secondary mb-4">Crie sua conta para responder, revisar e acompanhar seu caminho.</p>
            <div className="d-flex flex-wrap justify-content-center gap-2">
                <Link to="/criar-conta" className="btn btn-primary px-4 py-2">Começar a praticar<i className="bi bi-arrow-right ms-2" aria-hidden="true"></i></Link>
                <Link to="/provas" className="btn btn-outline-secondary px-4 py-2">Ver provas disponíveis</Link>
            </div>
            <p className="small text-body-secondary mt-3 mb-0">Já tem uma conta? <Link to="/entrar">Entre por aqui.</Link></p>
        </section>
    </div>
);

export default LandingPage;
