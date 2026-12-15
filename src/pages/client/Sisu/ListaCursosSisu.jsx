import { useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import PremiumConvite from '../../../components/client/Assinatura/PremiumConvite';
import Pagination from '../../../components/common/Pagination/Pagination';
import { registrarEvento } from '../../../services/analytics';
import sisuApi from '../../../services/apiServices/sisuApi';
import { selectIsPremium } from '../../../services/redux/assinaturaSlice';
import { TURNOS_SISU, UFS } from './comparacaoSisu';
import OfertaSisu from './OfertaSisu';

const QUANTIDADE = 20;
const SITUACOES = [['acima', 'Acima do corte'], ['perto', 'Perto'], ['abaixo', 'Abaixo']];

export default function ListaCursosSisu({ montarConsulta, versao }) {
    const premium = useSelector(selectIsPremium);
    const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
    const [filtros, setFiltros] = useState({ uf: '', curso: '', turno: '' });
    const [busca, setBusca] = useState(null);
    const [consulta, setConsulta] = useState({ status: 'idle' });
    const ultima = useRef(0);

    if (!premium) {
        return (
            <div className="card card-body border-0 shadow-sm p-4">
                <PremiumConvite motivo="sisu" />
                {!isAuthenticated && <p className="text-center small mt-3 mb-0">Já é Premium? <Link to="/entrar">Entre na sua conta</Link>.</p>}
            </div>
        );
    }

    const carregar = async (proxima) => {
        const numero = ++ultima.current;
        setBusca(proxima);
        setConsulta((atual) => ({ resultado: atual.versao === versao ? atual.resultado : undefined, status: 'loading', versao }));
        try {
            const resultado = await sisuApi.listarComparacao({ ...proxima, quantity: QUANTIDADE });
            if (numero === ultima.current) setConsulta({ status: 'ready', resultado, versao });
        } catch (error) {
            if (numero === ultima.current) setConsulta({ status: 'error', versao, mensagem: error.response?.status === 400 ? error.response.data?.message : null });
        }
    };

    const buscar = (event) => {
        event.preventDefault();
        const dados = montarConsulta(true);
        if (!dados) return;
        registrarEvento('listar_cursos_sisu');
        carregar({ ...dados, uf: filtros.uf || null, curso: filtros.curso.trim() || null, turno: filtros.turno || null, situacao: 'acima', page: 1 });
    };

    const mudarFiltro = (event) => setFiltros((atual) => ({ ...atual, [event.target.name]: event.target.value }));
    const { status, resultado, mensagem } = consulta.versao === versao ? consulta : { status: 'idle' };
    return (
        <>
            <form className="card border-0 shadow-sm" onSubmit={buscar}>
                <div className="card-body p-4">
                    <h2 className="h5 mb-3">Onde a sua nota alcança</h2>
                    <div className="row g-3 align-items-end">
                        <div className="col-sm-6 col-lg-2">
                            <label htmlFor="lista-uf" className="form-label">Estado</label>
                            <select id="lista-uf" name="uf" className="form-select" value={filtros.uf} onChange={mudarFiltro}><option value="">Todos</option>{UFS.map((uf) => <option key={uf} value={uf}>{uf}</option>)}</select>
                        </div>
                        <div className="col-sm-6 col-lg-3">
                            <label htmlFor="lista-turno" className="form-label">Turno</label>
                            <select id="lista-turno" name="turno" className="form-select" value={filtros.turno} onChange={mudarFiltro}><option value="">Todos</option>{TURNOS_SISU.map((turno) => <option key={turno} value={turno}>{turno}</option>)}</select>
                        </div>
                        <div className="col-lg-5">
                            <label htmlFor="lista-curso" className="form-label">Curso</label>
                            <input id="lista-curso" name="curso" type="search" maxLength={100} className="form-control" value={filtros.curso} onChange={mudarFiltro} placeholder="Ex.: Direito (opcional)" />
                        </div>
                        <div className="col-lg-2"><button type="submit" className="btn btn-primary w-100" disabled={status === 'loading'}>Ver cursos</button></div>
                    </div>
                </div>
            </form>
            {status === 'error' && <div className="alert alert-warning mb-0" role="alert">{mensagem || 'Não foi possível montar a lista agora. Tente novamente em instantes.'}</div>}
            {status === 'loading' && !resultado && <p role="status"><span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Comparando com os cursos…</p>}
            {resultado && status !== 'error' && (
                <section className="d-flex flex-column gap-3" aria-label="Cursos comparados" aria-busy={status === 'loading'}>
                    <div className="d-flex flex-wrap gap-2" role="group" aria-label="Situação em relação ao corte">
                        {SITUACOES.map(([situacao, nome]) => <button key={situacao} type="button" className={`btn btn-sm ${busca.situacao === situacao ? 'btn-primary' : 'btn-outline-primary'}`} aria-pressed={busca.situacao === situacao} onClick={() => carregar({ ...busca, situacao, page: 1 })}>{nome} ({resultado[situacao].toLocaleString('pt-BR')})</button>)}
                    </div>
                    <p className="small text-body-secondary mb-0">Cada curso aparece com a modalidade do seu perfil em que a diferença para o corte é mais favorável. Os mais próximos do corte vêm primeiro. “Perto” são até 20 pontos abaixo.</p>
                    {status === 'ready' && resultado.ofertas.length === 0 && <div className="card border-0 shadow-sm sisu-empty"><h3 className="h5">Nenhum curso aqui</h3><p className="text-body-secondary mb-0">Veja as outras situações ou mude os filtros.</p></div>}
                    {resultado.ofertas.map((oferta) => <OfertaSisu key={`${oferta.codigoCurso}|${oferta.campus}|${oferta.turno}`} oferta={oferta} ano={resultado.ano} />)}
                    {resultado.total > QUANTIDADE && <Pagination page={busca.page} totalPages={Math.ceil(resultado.total / QUANTIDADE)} onPageChange={(page) => carregar({ ...busca, page })} />}
                </section>
            )}
        </>
    );
}
