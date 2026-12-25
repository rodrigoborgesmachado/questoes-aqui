import { Link } from 'react-router-dom';
import Seo from '../../../components/common/Seo/Seo';
import { ehApp } from '../../../services/plataforma';
import './InstitutionalPage.css';

function SobrePage() {
    return (
        <article className='institutional-page'>
            <Seo title='Sobre' description='Conheça o Questões Aqui, plataforma de estudos com questões de provas reais do ENEM, vestibulares e processos seletivos, material por tema, ferramentas do Sisu e acompanhamento de desempenho.' />
            <div className='card border-0 shadow-sm institutional-card'>
                <h1 className='institutional-title'>Sobre o Questões Aqui</h1>

                <p className='institutional-paragraph'>
                    O Questões Aqui é uma plataforma digital de estudos com questões de provas reais do ENEM, de vestibulares,
                    de processos seletivos como os do IFTM e da UFU e de outros exames, como a OAB e a CPA. Nosso foco está na
                    resolução de questões, para que o aprendizado aconteça de forma ativa, prática e orientada por desempenho.
                </p>
                <p className='institutional-paragraph'>
                    Acreditamos que resolver questões não é apenas uma etapa do estudo, é o próprio estudo. Por isso, você pode
                    explorar o acervo sem login e, com uma conta, praticar, registrar suas respostas e acompanhar sua evolução.
                </p>

                <h2 className='institutional-section-title'>O que você encontra</h2>
                <ul className='institutional-list'>
                    <li><Link to='/provas'>Provas</Link> e <Link to='/questoes'>questões</Link> com filtros por tipo de prova, matéria e banca.</li>
                    <li>Prática com correção logo após cada resposta.</li>
                    <li><Link to='/materias'>Estude</Link>, com matérias, temas e material de apoio para revisar o conteúdo.</li>
                    <li><Link to='/sisu/notas-de-corte'>Notas de corte do Sisu</Link> e <Link to='/sisu/calculadora-enem'>calculadora de média para o Sisu</Link>.</li>
                    <li>Processos seletivos anteriores e notas de corte do IFTM e da UFU, além da redação da UFU.</li>
                    <li>Desempenho por matéria e histórico de respostas para planejar a próxima revisão.</li>
                </ul>

                <h2 className='institutional-section-title'>Para quem é a plataforma</h2>
                <ul className='institutional-list'>
                    <li>Estudantes do ensino médio que se preparam para o ENEM e para vestibulares.</li>
                    <li>Candidatos aos processos seletivos do IFTM e da UFU.</li>
                    <li>Quem se prepara para outros exames e concursos e quer intensificar a prática.</li>
                </ul>

                <h2 className='institutional-section-title'>Gratuito e Premium</h2>
                <p className='institutional-paragraph'>
                    O Questões Aqui pode ser usado gratuitamente, com anúncios e até 20 questões por dia. Para quem quer
                    intensificar a preparação, a assinatura Premium libera questões ilimitadas, simulados com cronômetro,
                    comentários completos, aulas dos temas que mais caem em cada prova e temas de cores exclusivos, sem anúncios.
                    {!ehApp() && <> Conheça os <Link to='/planos'>planos</Link>.</>}
                </p>

                <h2 className='institutional-section-title'>Aprova IF, Aprova UFU, Aprova ENEM e Aprova ITA</h2>
                <p className='institutional-paragraph'>
                    Para quem vai prestar o IFTM, a UFU, o Enem ou o ITA, o <a href='https://aprova-if.sunsalesystem.com.br/?utm_source=questoesaqui&utm_medium=sobre' target='_blank' rel='noopener noreferrer'>Aprova IF</a>,
                    o <a href='https://aprova-ufu.sunsalesystem.com.br/?utm_source=questoesaqui&utm_medium=sobre' target='_blank' rel='noopener noreferrer'>Aprova UFU</a>,
                    o <a href='https://aprova-enem.sunsalesystem.com.br/?utm_source=questoesaqui&utm_medium=sobre' target='_blank' rel='noopener noreferrer'>Aprova ENEM</a> e
                    o <a href='https://aprova-ita.sunsalesystem.com.br/?utm_source=questoesaqui&utm_medium=sobre' target='_blank' rel='noopener noreferrer'>Aprova ITA</a> oferecem
                    trilhas de preparação com as questões do Questões Aqui.
                </p>

                <h2 className='institutional-section-title'>Quem mantém</h2>
                <p className='institutional-paragraph'>
                    O Questões Aqui faz parte da SunSale System, um conjunto de soluções digitais voltadas para produtividade,
                    organização e educação. A plataforma está em constante evolução, com novas provas, conteúdos e funcionalidades
                    adicionados de forma planejada, sempre com foco em usabilidade, segurança e proteção de dados.
                </p>

                <div className='institutional-cta'>
                    <Link className='btn btn-outline-primary' to='/contato'>Entrar em contato</Link>
                </div>
            </div>
        </article>
    );
}

export default SobrePage;
