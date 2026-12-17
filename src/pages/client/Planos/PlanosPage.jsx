import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Seo from '../../../components/common/Seo/Seo';
import assinaturasApi from '../../../services/apiServices/assinaturasApi';
import { selectIsPremium, setAssinatura } from '../../../services/redux/assinaturaSlice';
import { setLoading } from '../../../services/redux/loadingSlice';
import { registrarEvento } from '../../../services/analytics';
import { cpfValido, formatarPreco, montarPlanos } from '../../../utils/assinatura';
import { lerCupom, marcarCupomEnviado, normalizarCupom, salvarCupom } from '../../../utils/cupom';
import { getLoginUrl, putDateOnPatternOnlyDate } from '../../../utils/functions';
import { maskCPF } from '../../../utils/masks';

const beneficios = [
    { texto: 'Simular o Enem completo: dois dias, redação e nota estimada por área', gratuito: false, premium: true },
    { texto: 'Treino de redação Enem e UFU com correção por IA e histórico', gratuito: false, premium: true },
    { texto: 'Comparar a nota do Enem com o corte do Sisu', gratuito: 'Um curso por vez', premium: 'Lista de cursos' },
    { texto: 'Questões por dia', gratuito: '20', premium: 'Ilimitadas' },
    { texto: 'Simulados com cronômetro e relatório', gratuito: false, premium: true },
    { texto: 'Comentários e resoluções completos', gratuito: 'Prévia', premium: true },
    { texto: 'Comentar nas questões', gratuito: false, premium: true },
    { texto: 'Aulas dos temas que mais caem em cada prova', gratuito: false, premium: true },
    { texto: 'Temas de cores', gratuito: 'Alguns', premium: 'Todos' },
    { texto: 'Sem anúncios', gratuito: false, premium: true },
];

const Valor = ({ valor }) => {
    if (valor === true) {
        return <i className="bi bi-check-circle-fill text-success" aria-label="Sim"></i>;
    }
    if (valor === false) {
        return <i className="bi bi-x-circle text-body-secondary" aria-label="Não"></i>;
    }
    return <span>{valor}</span>;
};

const PlanosPage = () => {
    const dispatch = useDispatch();
    const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
    const isPremium = useSelector(selectIsPremium);
    const assinatura = useSelector((state) => state.assinatura.dados);
    const [planos, setPlanos] = useState([]);
    const [erroPlanos, setErroPlanos] = useState(false);
    const [selecionado, setSelecionado] = useState('');
    const [cpf, setCpf] = useState('');
    const [cupom, setCupom] = useState(lerCupom);

    useEffect(() => {
        registrarEvento('view_planos');
        assinaturasApi.ofertas()
            .then((ofertas) => {
                const lista = montarPlanos(ofertas);
                setPlanos(lista);
                setSelecionado((lista.find((plano) => plano.destaque) || lista[0])?.chave || '');
            })
            .catch(() => setErroPlanos(true));
    }, []);

    useEffect(() => {
        if (isAuthenticated) {
            assinaturasApi.minha().then((response) => response.success && dispatch(setAssinatura(response.object))).catch(() => {});
        }
    }, [isAuthenticated, dispatch]);

    const handleCupom = (event) => {
        setCupom(event.target.value);
        salvarCupom(event.target.value);
    };

    const handleAssinar = async (event) => {
        event.preventDefault();
        if (!isAuthenticated) {
            return;
        }
        const plano = planos.find((item) => item.chave === selecionado);
        if (!plano) {
            toast.warning('Escolha um plano.');
            return;
        }
        if (!cpfValido(cpf)) {
            toast.warning('Informe um CPF válido.');
            return;
        }
        dispatch(setLoading(true));
        try {
            const response = await assinaturasApi.assinar(plano.chave, cpf, normalizarCupom(cupom));
            if (!response.success || !response.object) {
                toast.error(response.message || 'Não foi possível iniciar a assinatura.');
                return;
            }
            marcarCupomEnviado(cupom);
            registrarEvento('begin_checkout', { currency: 'BRL', value: plano.valor, items: [{ item_id: plano.chave, item_name: plano.nome, price: plano.valor }] });
            window.location.href = response.object;
        } catch {
            toast.error('Não foi possível iniciar a assinatura.');
        } finally {
            dispatch(setLoading(false));
        }
    };

    return (
        <div className="mx-auto" style={{ maxWidth: '960px' }}>
            <Seo title="Planos" description="Assine o Questões Aqui Premium: questões ilimitadas, Enem completo com nota estimada, redação Enem e UFU com correção por IA, simulados, comentários completos, aulas por prova e sem anúncios." />
            <div className="text-center mb-4">
                <h1 className="h3 mb-2"><i className="bi bi-gem text-app-primary me-2" aria-hidden="true"></i>Questões Aqui Premium</h1>
                <p className="text-body-secondary mb-0">Estude sem limites e sem anúncios. Cancele quando quiser.</p>
                {!isPremium && <a href="#planos-comparacao" className="small">Ver tudo o que está incluído</a>}
            </div>

            {isPremium && (
                <div className="alert alert-success d-flex flex-wrap align-items-center justify-content-between gap-2" role="status">
                    <span>
                        <i className="bi bi-patch-check-fill me-2" aria-hidden="true"></i>
                        Você é Premium{assinatura?.offername ? ` (${assinatura.offername})` : ''}{assinatura?.expiresat ? ` até ${putDateOnPatternOnlyDate(assinatura.expiresat)}` : ''}. Bons estudos!
                    </span>
                    <Link to="/praticar?randon=true" className="btn btn-success btn-sm">Praticar agora</Link>
                </div>
            )}

            {!isPremium && (
                <form className="mb-5" onSubmit={handleAssinar}>
                    {erroPlanos && <div className="alert alert-warning" role="alert">Não foi possível carregar os planos agora. Tente novamente em instantes.</div>}
                    <div className="row g-3 mb-4" role="radiogroup" aria-label="Planos">
                        {planos.map((plano) => (
                            <div key={plano.chave} className="col-md-4">
                                <label className={`card h-100 shadow-sm position-relative ${selecionado === plano.chave ? 'border-primary border-2' : 'border-0'}`} style={{ cursor: 'pointer' }}>
                                    {plano.destaque && <span className="badge bg-primary position-absolute top-0 start-50 translate-middle">Mais vantajoso</span>}
                                    <div className="card-body text-center">
                                        <input type="radio" className="form-check-input mb-2" name="plano" value={plano.chave} checked={selecionado === plano.chave} onChange={() => setSelecionado(plano.chave)} />
                                        <h2 className="h5 mb-1">{plano.nome}</h2>
                                        <p className="fs-4 fw-semibold mb-0">{formatarPreco(plano.valor)}</p>
                                        <p className="small text-body-secondary mb-1">{plano.meses > 1 ? `${formatarPreco(plano.porMes)} por mês` : 'por mês'}</p>
                                        {plano.economia > 0 && <span className="badge text-bg-success">Economize {plano.economia}%</span>}
                                        {plano.descricao && <p className="small text-body-secondary mt-2 mb-0">{plano.descricao}</p>}
                                    </div>
                                </label>
                            </div>
                        ))}
                    </div>

                    {planos.length > 0 && (
                        <div className="card border-0 shadow-sm mx-auto" style={{ maxWidth: '480px' }}>
                            <div className="card-body p-4">
                                <label htmlFor="planos-cupom" className="form-label">Cupom de desconto (opcional)</label>
                                <input id="planos-cupom" className="form-control text-uppercase mb-1" autoComplete="off" maxLength={50} value={cupom} onChange={handleCupom} />
                                <p className="small text-body-secondary">O desconto aparece na tela de pagamento.</p>
                                {isAuthenticated ? (
                                    <>
                                        <label htmlFor="planos-cpf" className="form-label">CPF</label>
                                        <input id="planos-cpf" className="form-control mb-1" inputMode="numeric" autoComplete="off" placeholder="000.000.000-00" maxLength={14} value={cpf} onChange={(event) => setCpf(maskCPF(event.target.value))} />
                                        <p className="small text-body-secondary">Usado só para emitir a cobrança. A renovação é automática e você pode cancelar quando quiser.</p>
                                        <button type="submit" className="btn btn-primary w-100">
                                            <i className="bi bi-lock me-1" aria-hidden="true"></i>Assinar e ir para o pagamento
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <p className="text-center mb-3">Entre na sua conta ou crie uma grátis para assinar.</p>
                                        <div className="d-grid gap-2">
                                            <Link to={getLoginUrl('/planos')} className="btn btn-primary">Entrar para assinar</Link>
                                            <Link to="/criar-conta" className="btn btn-outline-secondary">Criar conta</Link>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    )}
                </form>
            )}

            <h2 id="planos-comparacao" className="h5 mb-3" style={{ scrollMarginTop: '8rem' }}>Compare o Gratuito e o Premium</h2>
            <div className="card border-0 shadow-sm">
                <div className="table-responsive">
                    <table className="table align-middle mb-0">
                        <thead>
                            <tr>
                                <th scope="col">Recurso</th>
                                <th scope="col" className="text-center">Gratuito</th>
                                <th scope="col" className="text-center">Premium</th>
                            </tr>
                        </thead>
                        <tbody>
                            {beneficios.map((item) => (
                                <tr key={item.texto}>
                                    <td>{item.texto}</td>
                                    <td className="text-center"><Valor valor={item.gratuito} /></td>
                                    <td className="text-center fw-semibold"><Valor valor={item.premium} /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default PlanosPage;
