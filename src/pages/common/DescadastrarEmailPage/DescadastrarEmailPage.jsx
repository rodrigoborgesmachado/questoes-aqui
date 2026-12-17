import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import campanhasCupomApi from '../../../services/apiServices/campanhasCupomApi';
import BrandLogo from '../../../components/common/BrandLogo/BrandLogo';
import '../LoginPage/LoginPage.css';

const DescadastrarEmailPage = () => {
    const { id } = useParams();
    const [status, setStatus] = useState('inicial');

    const descadastrar = async () => {
        setStatus('loading');
        try {
            await campanhasCupomApi.descadastrar(id);
            setStatus('success');
        } catch (error) {
            setStatus([400, 404].includes(error.response?.status) ? 'invalido' : 'error');
        }
    };

    return (
        <main className="login-page">
            <div className="card border-0 shadow-lg login-card">
                <div className="card-body p-4 p-md-5 text-center">
                    <div className="mb-4">
                        <BrandLogo size="lg" to="/" />
                    </div>
                    <h1 className="h3 mb-4">Emails de ofertas</h1>
                    {status === 'success' && (
                        <>
                            <p className="mb-4" role="status">Pronto! Você não receberá mais ofertas por email. Os emails sobre a sua conta continuam chegando.</p>
                            <Link to="/" className="btn btn-outline-secondary w-100">Ir para o início</Link>
                        </>
                    )}
                    {status === 'invalido' && (
                        <>
                            <p className="mb-4" role="alert">Este link é inválido. Abra o link do último email que você recebeu ou fale com o suporte.</p>
                            <Link to="/contato" className="btn btn-outline-secondary w-100">Falar com o suporte</Link>
                        </>
                    )}
                    {['inicial', 'loading', 'error'].includes(status) && (
                        <>
                            <p className="mb-4">Deseja parar de receber ofertas e cupons do Questões Aqui?</p>
                            {status === 'error' && <p className="text-danger" role="alert">Não foi possível concluir agora. Tente novamente.</p>}
                            <button type="button" className="btn btn-primary w-100" onClick={descadastrar} disabled={status === 'loading'}>Não quero mais receber ofertas</button>
                        </>
                    )}
                </div>
            </div>
        </main>
    );
};

export default DescadastrarEmailPage;
