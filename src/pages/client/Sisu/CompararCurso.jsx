import { useState } from 'react';
import { registrarEvento } from '../../../services/analytics';
import sisuApi from '../../../services/apiServices/sisuApi';
import OfertaSisu from './OfertaSisu';
import SisuSelect from './SisuSelect';
import useSisuList from './useSisuList';

export default function CompararCurso({ montarConsulta, versao }) {
    const [instituicao, setInstituicao] = useState('');
    const [curso, setCurso] = useState('');
    const [consulta, setConsulta] = useState({ status: 'idle' });
    const instituicoes = useSisuList(sisuApi.getInstituicoes);
    const cursos = useSisuList(sisuApi.getCursos, instituicao || null);

    const comparar = async (event) => {
        event.preventDefault();
        const dados = montarConsulta();
        if (!dados) return;
        setConsulta({ status: 'loading', versao });
        registrarEvento('comparar_curso_sisu');
        try {
            const resultado = await sisuApi.compararCurso({ ...dados, codigoInstituicao: Number(instituicao), codigoCurso: Number(curso) });
            setConsulta({ status: 'ready', resultado, versao });
        } catch {
            setConsulta({ status: 'error', versao });
        }
    };

    const { status, resultado } = consulta.versao === versao ? consulta : { status: 'idle' };
    return (
        <>
            <form className="card border-0 shadow-sm" onSubmit={comparar}>
                <div className="card-body p-4">
                    <h2 className="h5 mb-3">Qual curso você quer?</h2>
                    <div className="row g-3 align-items-end">
                        <div className="col-lg-5"><SisuSelect id="comparar-instituicao" label="Instituição" resource={instituicoes} value={instituicao} onChange={(value) => { setInstituicao(value); setCurso(''); setConsulta({ status: 'idle' }); }} placeholder="Selecione uma instituição" /></div>
                        <div className="col-lg-5"><SisuSelect key={instituicao} id="comparar-curso" label="Curso" resource={cursos} value={curso} onChange={(value) => { setCurso(value); setConsulta({ status: 'idle' }); }} placeholder={instituicao ? 'Selecione um curso' : 'Escolha a instituição primeiro'} /></div>
                        <div className="col-lg-2"><button type="submit" className="btn btn-primary w-100" disabled={!instituicao || !curso || status === 'loading'}>Comparar</button></div>
                    </div>
                </div>
            </form>
            {status === 'loading' && <p role="status"><span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Comparando com o corte…</p>}
            {status === 'error' && <div className="alert alert-warning mb-0" role="alert">Não foi possível comparar agora. Tente novamente em instantes.</div>}
            {status === 'ready' && resultado.ofertas.length === 0 && <div className="card border-0 shadow-sm sisu-empty"><h3 className="h5">Curso sem oferta na última edição</h3><p className="text-body-secondary mb-0">Este curso não tem vagas com pesos e corte{resultado.ano ? ` no Sisu ${resultado.ano}` : ''}. Escolha outro curso ou consulte o histórico de notas de corte.</p></div>}
            {status === 'ready' && resultado.ofertas.map((oferta) => <OfertaSisu key={`${oferta.campus}|${oferta.turno}`} oferta={oferta} ano={resultado.ano} />)}
        </>
    );
}
