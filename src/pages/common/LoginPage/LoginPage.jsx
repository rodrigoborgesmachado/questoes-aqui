import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { login } from '../../../services/redux/authSlice';
import tokenApi from '../../../services/apiServices/token';
import BrandLogo from '../../../components/common/BrandLogo/BrandLogo';
import './LoginPage.css';
import { setLoading } from '../../../services/redux/loadingSlice';
import { getLoginErrorMessage } from './loginUtils';
import { registrarEvento } from '../../../services/analytics';

const LoginPage = () => {
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [searchParams, setSearchParams] = useSearchParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();

    useEffect(() => {
        if (searchParams.get('reason') === 'session-expired') {
            toast.info('Sessão expirada. Faça login novamente.');
            setSearchParams({}, { replace: true });
        }
    }, [searchParams, setSearchParams]);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');
        try {
            dispatch(setLoading(true));
            const response = await tokenApi.getToken({ userName: identifier, password });
            const returnUrl = searchParams.get('returnUrl');
            dispatch(login({
                access_token: response.token,
                name: response.nome,
                code: response.Id ?? response.id,
                admin: response.admin,
                foto: response.foto,
            }));
            registrarEvento('login', { method: 'email' });
            navigate(`${response.admin}` !== '1' && returnUrl?.startsWith('/') ? returnUrl : '/', { replace: true });
            toast.success('Bem vindo!');
        } catch (requestError) {
            setError(getLoginErrorMessage(requestError));
        } finally {
            dispatch(setLoading(false));
        }
    };

    return (
        <main className="login-page">
            <div className="card border-0 shadow-lg login-card">
                <div className="card-body p-4 p-md-5">
                    <div className="text-center mb-4">
                        <BrandLogo size="lg" to="/" />
                    </div>
                    <h1 className="h3 mb-2">Entrar</h1>
                    <p className="text-body-secondary mb-4">Acesse sua conta</p>
                    {searchParams.get('returnUrl') && <div className="alert alert-info py-2 small" role="status">Entre na sua conta para continuar.</div>}
                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label htmlFor="identifier" className="form-label">Email</label>
                            <input id="identifier" type="email" className="form-control" value={identifier} onChange={(event) => setIdentifier(event.target.value)} placeholder="Digite seu email" autoComplete="username" required />
                        </div>
                        <div className="mb-3">
                            <label htmlFor="password" className="form-label">Senha</label>
                            <input id="password" type="password" className="form-control" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Digite sua senha" autoComplete="current-password" required />
                        </div>
                        {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}
                        <div className="d-flex justify-content-end mb-3">
                            <Link to="/recuperar-senha" className="link-secondary small">Esqueceu a senha?</Link>
                        </div>
                        <button type="submit" className="btn btn-primary w-100">Acessar</button>
                    </form>
                    <div className="border-top text-center mt-4 pt-4">
                        <p className="text-body-secondary small mb-2">Ainda não tem conta?</p>
                        <Link to="/criar-conta" className="btn btn-outline-primary w-100">Criar conta grátis</Link>
                    </div>
                    <div className="text-center mt-4 small">
                        <Link to="/" className="link-secondary">Voltar ao início</Link>
                    </div>
                </div>
            </div>
        </main>
    );
};

export default LoginPage;
