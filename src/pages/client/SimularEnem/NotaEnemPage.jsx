import { Link } from 'react-router-dom';
import Seo from '../../../components/common/Seo/Seo';
import { formatarNota } from '../../../utils/simuladoEnem';

// Calculado com os parâmetros do Inep para a aplicação regular de 2023 (Linguagens com inglês).
const exemplo = { ano: 2023, acertos: 20, faceis: 699.7, dificeis: 362.5 };
const limites = [
    ['Linguagens', 288.5, 822.9],
    ['Ciências Humanas', 293.4, 825.6],
    ['Ciências da Natureza', 323.3, 873.2],
    ['Matemática', 328.2, 970.8],
];

const parametros = [
    { icon: 'bi-funnel', title: 'Discriminação', text: 'O quanto a questão separa quem domina o assunto de quem ainda não domina.' },
    { icon: 'bi-bar-chart-steps', title: 'Dificuldade', text: 'O nível de conhecimento necessário para ter uma boa chance de acertar.' },
    { icon: 'bi-dice-5', title: 'Acerto ao acaso', text: 'A chance de alguém acertar no chute, mesmo sem saber o conteúdo.' },
];

const duvidas = [
    { title: 'Acertei o mesmo que um colega. Por que a nota é diferente?', text: 'Porque importa quais questões cada um acertou. Quem acerta as fáceis e as médias mostra um desempenho coerente. Acertar só as difíceis e errar as fáceis parece chute, e a nota sobe menos.' },
    { title: 'Chutar tira ponto?', text: 'Não. Um acerto nunca diminui a nota, só pode valer pouco. Deixar em branco conta como erro, então é melhor marcar uma alternativa do que não responder.' },
    { title: 'Por que a nota de quem erra tudo não é zero?', text: 'Porque a TRI estima um nível de conhecimento em uma escala, e não a soma de pontos. Cada prova tem uma nota mínima e uma máxima, que mudam de um ano para o outro.' },
    { title: 'Uma questão difícil vale mais?', text: 'Não há um valor fixo por questão. O efeito de cada acerto depende das outras respostas da mesma área.' },
    { title: 'E as questões anuladas?', text: 'Elas ficam fora do cálculo. O mesmo vale para uma questão sem parâmetros publicados pelo Inep, e nesse caso avisamos que a nota é aproximada.' },
];

export default function NotaEnemPage() {
    return (
        <article className="mx-auto" style={{ maxWidth: '860px' }}>
            <Seo title="Como a nota do Enem é calculada" description="Entenda a TRI, por que o mesmo número de acertos dá notas diferentes, como a redação é avaliada e como o Questões Aqui estima a sua nota do Enem." />
            <header className="mb-4">
                <h1 className="h3 mb-2">Como a nota do Enem é calculada</h1>
                <p className="text-body-secondary mb-0">O Enem não soma acertos. Cada área tem uma nota calculada pela Teoria de Resposta ao Item, a TRI, e a redação é avaliada à parte. Veja como isso funciona e como estimamos a sua nota aqui no site.</p>
            </header>

            <section className="card border-0 shadow-sm mb-4" aria-labelledby="nota-exemplo">
                <div className="card-body p-4">
                    <h2 id="nota-exemplo" className="h5 mb-2">Os mesmos {exemplo.acertos} acertos, duas notas</h2>
                    <p>Veja o que acontece em Matemática no Enem {exemplo.ano} com {exemplo.acertos} acertos:</p>
                    <div className="row g-3 mb-3">
                        {[['Nas 20 questões mais fáceis', exemplo.faceis], ['Nas 20 questões mais difíceis', exemplo.dificeis]].map(([label, nota]) => (
                            <div key={label} className="col-sm-6">
                                <div className="border rounded-3 p-3 h-100">
                                    <div className="small text-body-secondary">{label}</div>
                                    <div className="fs-2 fw-semibold">{formatarNota(nota)}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <p className="mb-0">São dois casos extremos, mas mostram a ideia: a TRI olha para o conjunto das respostas, e não só para a quantidade. Por isso, garantir as questões fáceis e médias costuma render mais do que insistir nas difíceis.</p>
                </div>
            </section>

            <section className="mb-4" aria-labelledby="nota-tri">
                <h2 id="nota-tri" className="h5 mb-2">O que a TRI considera em cada questão</h2>
                <p>O Inep publica três parâmetros para cada questão. Com eles e com as suas respostas, o cálculo procura o nível de conhecimento que melhor explica os seus acertos e erros na área.</p>
                <div className="row g-3">
                    {parametros.map((item) => (
                        <div key={item.title} className="col-md-4">
                            <div className="card border-0 shadow-sm h-100">
                                <div className="card-body">
                                    <span className="client-icon-circle mb-2"><i className={`bi ${item.icon}`} aria-hidden="true"></i></span>
                                    <h3 className="h6 mb-1">{item.title}</h3>
                                    <p className="small text-body-secondary mb-0">{item.text}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section className="card border-0 shadow-sm mb-4" aria-labelledby="nota-escala">
                <div className="card-body p-4">
                    <h2 id="nota-escala" className="h5 mb-2">A escala não vai de 0 a 1000</h2>
                    <p>Nas quatro áreas, 500 é a referência: o desempenho médio dos concluintes da rede pública em 2009. A menor e a maior nota possíveis dependem das questões de cada prova. No Enem {exemplo.ano}, pelo nosso cálculo, elas foram:</p>
                    <div className="table-responsive">
                        <table className="table align-middle mb-0">
                            <thead><tr><th scope="col">Área</th><th scope="col" className="text-end">Errando tudo</th><th scope="col" className="text-end">Acertando tudo</th></tr></thead>
                            <tbody>{limites.map(([area, minima, maxima]) => <tr key={area}><td>{area}</td><td className="text-end">{formatarNota(minima)}</td><td className="text-end">{formatarNota(maxima)}</td></tr>)}</tbody>
                        </table>
                    </div>
                </div>
            </section>

            <section className="card border-0 shadow-sm mb-4" aria-labelledby="nota-redacao">
                <div className="card-body p-4">
                    <h2 id="nota-redacao" className="h5 mb-2">A redação não usa a TRI</h2>
                    <p>Ela vai de 0 a 1000, somando cinco competências de 0 a 200 pontos. No Enem, dois corretores avaliam o texto e a nota é a média dos dois, com um terceiro quando eles discordam muito.</p>
                    <p className="mb-0">Aqui, uma inteligência artificial avalia as mesmas cinco competências. É uma referência para treinar e pode ser diferente da nota de um corretor. <Link to="/provas?tipos=ENEM&aba=redacao">Veja como a redação é corrigida</Link>.</p>
                </div>
            </section>

            <section className="card border-0 shadow-sm mb-4" aria-labelledby="nota-site">
                <div className="card-body p-4">
                    <h2 id="nota-site" className="h5 mb-2">Como calculamos a nota no Questões Aqui</h2>
                    <ul className="mb-3">
                        <li>Usamos os parâmetros que o Inep divulgou para as questões daquela prova.</li>
                        <li>Em Linguagens, entram só as questões da língua estrangeira que você escolheu.</li>
                        <li>Questões em branco contam como erro, e as anuladas ficam de fora.</li>
                        <li>O valor depois do ± mostra a margem da estimativa: quanto menor, mais precisa ela é.</li>
                        <li>A média geral é simples: as quatro áreas e a redação, com o mesmo peso. O Enem não divulga essa média.</li>
                    </ul>
                    <p>Comparamos o cálculo com notas de participantes publicadas nos microdados do Inep de 2015 a 2024. A diferença média foi de até 0,1 ponto, com cinco exceções: Ciências da Natureza, Ciências Humanas e Matemática em 2017, Ciências da Natureza em 2018 e Matemática em 2019. Nelas, os parâmetros publicados não reproduzem a nota oficial, e o resultado aparece como nota aproximada. A prova de 2025 usa o mesmo cálculo, mas ainda não foi comparada.</p>
                    <p className="small text-body-secondary mb-0">A nota é uma estimativa para orientar seus estudos, sem vínculo com o Inep. O resultado oficial é só o divulgado por ele.</p>
                </div>
            </section>

            <section className="card border-0 shadow-sm mb-4" aria-labelledby="nota-sisu">
                <div className="card-body p-4">
                    <h2 id="nota-sisu" className="h5 mb-2">E no Sisu?</h2>
                    <p className="mb-3">Cada instituição pode dar um peso diferente a cada área e à redação. Por isso, a mesma nota do Enem pode render médias diferentes de um curso para outro.</p>
                    <div className="d-flex flex-wrap gap-2">
                        <Link to="/sisu/calculadora-enem" className="btn btn-outline-primary btn-sm">Calcular com os pesos do curso</Link>
                        <Link to="/sisu/notas-de-corte" className="btn btn-outline-primary btn-sm">Ver notas de corte do Sisu</Link>
                    </div>
                </div>
            </section>

            <section className="mb-4" aria-labelledby="nota-duvidas">
                <h2 id="nota-duvidas" className="h5 mb-3">Dúvidas comuns</h2>
                {duvidas.map((item) => (
                    <div key={item.title} className="mb-3">
                        <h3 className="h6 mb-1">{item.title}</h3>
                        <p className="text-body-secondary mb-0">{item.text}</p>
                    </div>
                ))}
            </section>

            <section className="card border-0 shadow-sm">
                <div className="card-body p-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
                    <div>
                        <h2 className="h5 mb-1">Quer saber a sua?</h2>
                        <p className="text-body-secondary mb-0">Faça um ano completo e veja a nota por área, a redação e a média geral.</p>
                    </div>
                    <Link to="/enem/simular" className="btn btn-primary">Simular o Enem</Link>
                </div>
            </section>
        </article>
    );
}
