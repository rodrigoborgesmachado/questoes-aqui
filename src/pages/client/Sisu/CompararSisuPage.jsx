import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Seo from '../../../components/common/Seo/Seo';
import CompararCurso from './CompararCurso';
import DuvidasSisu from './DuvidasSisu';
import ListaCursosSisu from './ListaCursosSisu';
import { SISU } from './calendarioSisu';
import { AREAS_SISU, montarNotasSisu, montarPerfil, PERFIL_INICIAL } from './comparacaoSisu';
import './Sisu.css';

const ABAS = [['curso', 'Quero este curso'], ['lista', 'Onde minha nota alcança']];

const duvidas = [
    { title: 'Com qual nota de corte a minha nota é comparada?', text: 'Com a da chamada regular da última edição do Sisu disponível no site. O ano aparece no resultado. O corte da próxima edição só é conhecido durante o processo e pode ser maior ou menor.' },
    { title: 'Por que a minha nota muda de um curso para outro?', text: 'Porque cada instituição define os pesos das áreas e da redação em cada curso. Se o curso dá mais peso a Matemática, por exemplo, quem foi bem nela fica com uma nota maior ali do que em outro curso.' },
    { title: 'Minha nota ficou abaixo do corte. E agora?', text: 'Compare outros cursos, turnos e instituições, e veja se você pode concorrer por alguma cota. Durante as inscrições, dá para trocar as opções até o fim do prazo. Quem não for selecionado ainda pode participar da lista de espera.' },
    { title: 'Ficar acima do corte garante a vaga?', text: 'Não. O corte usado aqui é de uma edição que já passou. O resultado depende das vagas e das notas de quem se inscrever, e alguns cursos também exigem nota mínima em cada área.' },
];

export default function CompararSisuPage() {
    const recebidas = useLocation().state?.notas;
    const [notas, setNotas] = useState(() => recebidas ?? {});
    const [perfil, setPerfil] = useState(PERFIL_INICIAL);
    const [aba, setAba] = useState('curso');
    const [versao, setVersao] = useState(0);
    const [erro, setErro] = useState('');

    // Mudar nota ou perfil esconde o resultado anterior para não mostrar uma comparação antiga.
    const mudarNota = (chave, valor) => { setNotas((atual) => ({ ...atual, [chave]: valor })); setVersao((atual) => atual + 1); setErro(''); };
    const mudarPerfil = (campo, valor) => { setPerfil((atual) => ({ ...atual, [campo]: valor })); setVersao((atual) => atual + 1); };

    const montarConsulta = (todas = false) => {
        try {
            const valores = montarNotasSisu(notas);
            if (todas && Object.values(valores).includes(null)) throw new Error('Informe as quatro áreas e a redação para ver a lista.');
            setErro('');
            return { notas: valores, perfil: montarPerfil(perfil) };
        } catch (error) {
            setErro(error.message);
            document.getElementById('comparar-notas')?.scrollIntoView({ block: 'start' });
            return null;
        }
    };

    const opcao = (campo, texto) => (
        <div className="form-check">
            <input id={`perfil-${campo}`} type="checkbox" className="form-check-input" checked={perfil[campo]} onChange={(event) => mudarPerfil(campo, event.target.checked)} />
            <label htmlFor={`perfil-${campo}`} className="form-check-label">{texto}</label>
        </div>
    );

    return (
        <div className="sisu-page">
            <Seo title={`Sisu ${SISU.ano}: compare sua nota do Enem com o corte`} description="Escolha um curso e compare sem login a sua nota do Enem, já com os pesos, com o corte da última edição do Sisu na ampla concorrência e nas cotas." />
            <header className="d-flex flex-wrap align-items-end justify-content-between gap-3">
                <div className="sisu-page-heading">
                    <p className="small text-app-primary fw-semibold mb-2"><i className="bi bi-bullseye me-2" aria-hidden="true"></i>Sisu · Planeje sua preparação</p>
                    <h1 className="h3 mb-2">Compare sua nota com o corte</h1>
                    <p className="text-body-secondary mb-0">Calculamos a sua nota com os pesos de cada curso e comparamos com o corte da última edição do Sisu, na ampla concorrência e nas cotas que servem para você.</p>
                </div>
                <Link to="/sisu/notas-de-corte" className="btn btn-outline-primary">Histórico de notas de corte</Link>
            </header>

            <section id="comparar-notas" className="card border-0 shadow-sm" aria-labelledby="comparar-notas-titulo">
                <div className="card-body p-4">
                    <h2 id="comparar-notas-titulo" className="h5 mb-1">Suas notas</h2>
                    <p className="small text-body-secondary">{recebidas ? 'Preenchemos com a nota estimada do seu simulado. Você pode alterar.' : <>Digite as notas do Enem ou <Link to="/enem/simular">faça um simulado</Link> para estimar.</>}</p>
                    <div className="row g-3">
                        {AREAS_SISU.map(({ chave, nome }) => (
                            <div key={chave} className="col-6 col-md-4 col-xl">
                                <label htmlFor={`nota-${chave}`} className="form-label small">{nome}</label>
                                <input id={`nota-${chave}`} type="text" inputMode="decimal" maxLength={8} autoComplete="off" className="form-control" value={notas[chave] ?? ''} onChange={(event) => mudarNota(chave, event.target.value)} placeholder="0 a 1000" />
                            </div>
                        ))}
                    </div>
                    {erro && <div className="alert alert-danger mt-3 mb-0" role="alert">{erro}</div>}
                    <hr className="my-4" />
                    <h2 className="h5 mb-1">Você pode usar cotas?</h2>
                    <p className="small text-body-secondary">Usamos estas respostas só para esta comparação. Elas não são salvas.</p>
                    {opcao('escolaPublica', 'Fiz (ou vou fazer) todo o ensino médio em escola pública')}
                    {perfil.escolaPublica && (
                        <div className="sisu-perfil">
                            {opcao('baixaRenda', 'Minha família tem renda de até 1 salário mínimo por pessoa')}
                            {opcao('quilombola', 'Sou quilombola')}
                            {opcao('deficiencia', 'Sou pessoa com deficiência')}
                            <div className="mt-2">
                                <label htmlFor="perfil-raca" className="form-label small">Autodeclaração</label>
                                <select id="perfil-raca" className="form-select" value={perfil.raca} onChange={(event) => mudarPerfil('raca', event.target.value)}>
                                    <option value="">Não usar / outra</option>
                                    <option value="pretoPardo">Preta ou parda</option>
                                    <option value="indigena">Indígena</option>
                                </select>
                            </div>
                        </div>
                    )}
                    {!perfil.escolaPublica && <p className="small text-body-secondary mt-2 mb-0">As cotas da lei exigem escola pública. Sem ela, comparamos só com a ampla concorrência.</p>}
                </div>
            </section>

            <div className="d-flex flex-wrap gap-2" role="group" aria-label="Tipo de comparação">
                {ABAS.map(([chave, nome]) => <button key={chave} type="button" className={`btn ${aba === chave ? 'btn-primary' : 'btn-outline-primary'}`} aria-pressed={aba === chave} onClick={() => setAba(chave)}>{nome}</button>)}
            </div>

            {aba === 'curso' ? <CompararCurso versao={versao} montarConsulta={montarConsulta} /> : <ListaCursosSisu versao={versao} montarConsulta={montarConsulta} />}

            <p className="small text-body-secondary mb-0"><i className="bi bi-info-circle me-2" aria-hidden="true"></i>O corte é o da chamada regular e muda a cada edição: ficar acima dele não garante a vaga. A nota de um simulado é uma estimativa. Cotas e bônus próprios de cada instituição não entram nesta comparação. Confira o edital e os dados oficiais no site do Sisu.</p>

            <DuvidasSisu pagina="/sisu/comparar" duvidas={duvidas} />
        </div>
    );
}
