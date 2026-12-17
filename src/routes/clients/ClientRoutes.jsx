import React, { lazy, Suspense, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import ClientLayout from '../../layouts/client/ClientLayout';
import PrivateRoute from './PrivateRoute';
import LoginPage from '../../pages/common/LoginPage/LoginPage';
import RecoverPasswordPage from '../../pages/common/RecoverPasswordPage/RecoverPasswordPage';
import ResetPasswordPage from '../../pages/common/ResetPasswordPage/ResetPasswordPage';
import CreateAccountPage from '../../pages/common/CreateAccountPage/CreateAccountPage';
import ValidateAccountPage from '../../pages/common/ValidateAccountPage/ValidateAccountPage';
import DescadastrarEmailPage from '../../pages/common/DescadastrarEmailPage/DescadastrarEmailPage';
import HomePage from '../../pages/client/Home/HomePage';
import ProvasPage from '../../pages/client/Provas/ProvasPage/ProvasPage';
import ProvaQuestoesPage from '../../pages/client/Provas/ProvaQuestoesPage/ProvaQuestoesPage';
import ProvaAulasPage from '../../pages/client/Provas/ProvaAulasPage/ProvaAulasPage';
import AulaPage from '../../pages/client/Provas/AulaPage/AulaPage';
import ProvasTipoPage from '../../pages/client/Provas/ProvasTipoPage/ProvasTipoPage';
import tiposProva from '../../pages/client/Provas/ProvasPage/tiposProva';
import QuestoesPage from '../../pages/client/Questoes/QuestoesPage/QuestoesPage';
import QuestaoPublicaPage from '../../pages/client/Questoes/QuestaoPublicaPage/QuestaoPublicaPage';
import MateriasPage from '../../pages/client/Materias/MateriasPage/MateriasPage';
import TemaPage from '../../pages/client/Materias/TemaPage/TemaPage';
import PraticarPage from '../../pages/client/Praticar/PraticarPage';
import SimuladosPage from '../../pages/client/Simulados/SimuladosPage/SimuladosPage';
import SimuladoPage from '../../pages/client/Simulados/SimuladoPage/SimuladoPage';
import SimuladoResultadoPage from '../../pages/client/Simulados/SimuladoResultadoPage/SimuladoResultadoPage';
import AvaliacaoResponderPage from '../../pages/client/Avaliacoes/AvaliacaoResponderPage/AvaliacaoResponderPage';
import AvaliacaoResultadoPage from '../../pages/client/Avaliacoes/AvaliacaoResultadoPage/AvaliacaoResultadoPage';
import HistoricoPage from '../../pages/client/Historico/HistoricoPage';
import DesempenhoPage from '../../pages/client/Desempenho/DesempenhoPage';
import RankingPage from '../../pages/client/Ranking/RankingPage';
import PerfilPage from '../../pages/client/Perfil/PerfilPage';
import SobrePage from '../../pages/client/Institutional/SobrePage';
import PrivacidadePage from '../../pages/client/Institutional/PrivacidadePage';
import TermosPage from '../../pages/client/Institutional/TermosPage';
import ContatoPage from '../../pages/client/Institutional/ContatoPage';
import MaisPage from '../../pages/client/Mais/MaisPage';
import PlanosPage from '../../pages/client/Planos/PlanosPage';
import { ehApp } from '../../services/plataforma';
import { registrarPagina } from '../../services/analytics';
import { tipoPath } from '../../utils/slug';

const RedacaoPage = lazy(() => import('../../pages/client/Redacao/RedacaoPage'));
const NotasCortePage = lazy(() => import('../../pages/client/Sisu/NotasCortePage'));
const CompararSisuPage = lazy(() => import('../../pages/client/Sisu/CompararSisuPage'));
const CalculadoraEnemPage = lazy(() => import('../../pages/client/Sisu/CalculadoraEnemPage'));
const SimularEnemPage = lazy(() => import('../../pages/client/SimularEnem/SimularEnemPage'));
const SimularEnemAnoPage = lazy(() => import('../../pages/client/SimularEnem/SimularEnemAnoPage'));
const NotaEnemPage = lazy(() => import('../../pages/client/SimularEnem/NotaEnemPage'));
const EtapaEnemPage = lazy(() => import('../../pages/client/SimularEnem/EtapaEnemPage'));

const ClientRoutes = () => {
    const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
    const { pathname, search } = useLocation();

    useEffect(() => {
        const timer = setTimeout(() => registrarPagina(`${pathname}${search}`), 800);
        return () => clearTimeout(timer);
    }, [pathname, search]);

    return (
        <Routes>
            <Route path="/entrar" element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />} />
            <Route path="/criar-conta" element={isAuthenticated ? <Navigate to="/" replace /> : <CreateAccountPage />} />
            <Route path="/recuperar-senha" element={<RecoverPasswordPage />} />
            <Route path="/resetpass/:guid" element={<ResetPasswordPage />} />
            <Route path="/valida/:guid" element={<ValidateAccountPage />} />
            <Route path="/descadastrar/:id" element={<DescadastrarEmailPage />} />
            <Route element={<ClientLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/sobre" element={<SobrePage />} />
                <Route path="/privacidade" element={<PrivacidadePage />} />
                <Route path="/termos" element={<TermosPage />} />
                <Route path="/contato" element={<ContatoPage />} />
                {ehApp() && <Route path="/mais" element={<MaisPage />} />}
                {!ehApp() && <Route path="/planos" element={<PlanosPage />} />}
                <Route path="/sisu/notas-de-corte" element={<Suspense fallback={<p role="status">Carregando notas de corte...</p>}><NotasCortePage /></Suspense>} />
                <Route path="/sisu/comparar" element={<Suspense fallback={<p role="status">Carregando...</p>}><CompararSisuPage /></Suspense>} />
                <Route path="/sisu/calculadora-enem" element={<Suspense fallback={<p role="status">Carregando calculadora...</p>}><CalculadoraEnemPage /></Suspense>} />
                <Route path="/enem/como-a-nota-e-calculada" element={<Suspense fallback={<p role="status">Carregando...</p>}><NotaEnemPage /></Suspense>} />
                <Route path="/enem/simular" element={<Suspense fallback={<p role="status">Carregando...</p>}><SimularEnemPage /></Suspense>} />
                <Route path="/enem/simular/:ano" element={<Suspense fallback={<p role="status">Carregando...</p>}><SimularEnemAnoPage /></Suspense>} />
                <Route path="/notasCorte" element={<Navigate to="/sisu/notas-de-corte" replace />} />
                <Route path="/calculadoraEnem" element={<Navigate to="/sisu/calculadora-enem" replace />} />
                <Route path="/provas" element={<ProvasPage />} />
                {tiposProva.map((tipo) => <Route key={tipo.descricao} path={tipoPath(tipo.descricao)} element={<ProvasTipoPage key={tipo.descricao} tipo={tipo} />} />)}
                <Route path="/provas/:provaId" element={<ProvaQuestoesPage />} />
                <Route path="/provas/:provaId/:slug" element={<ProvaQuestoesPage />} />
                <Route path="/provas/:provaId/aulas" element={<ProvaAulasPage />} />
                <Route path="/questoes" element={<QuestoesPage />} />
                <Route path="/questoes/:id" element={<QuestaoPublicaPage />} />
                <Route path="/questoes/:id/:slug" element={<QuestaoPublicaPage />} />
                <Route path="/materias" element={<MateriasPage />} />
                <Route path="/materias/:temaId" element={<TemaPage />} />
                <Route path="/materias/:temaId/:slug" element={<TemaPage />} />
                <Route element={<PrivateRoute />}>
                    <Route path="/praticar" element={<PraticarPage />} />
                    <Route path="/redacao/ufu" element={<Suspense fallback={<p role="status">Carregando redação…</p>}><RedacaoPage /></Suspense>} />
                    <Route path="/redacao/ufu/:slug" element={<Suspense fallback={<p role="status">Carregando redação…</p>}><RedacaoPage /></Suspense>} />
                    <Route path="/redacao/enem" element={<Suspense fallback={<p role="status">Carregando redação…</p>}><RedacaoPage key="enem" tipo="enem" /></Suspense>} />
                    <Route path="/redacao/enem/:slug" element={<Suspense fallback={<p role="status">Carregando redação…</p>}><RedacaoPage key="enem" tipo="enem" /></Suspense>} />
                    <Route path="/enem/simular/:ano/:id/:etapa" element={<Suspense fallback={<p role="status">Carregando a etapa…</p>}><EtapaEnemPage /></Suspense>} />
                    <Route path="/simulados" element={<SimuladosPage />} />
                    <Route path="/provas/:provaId/aulas/:temaId" element={<AulaPage />} />
                    <Route path="/simulados/prova/:provaId" element={<SimuladoPage />} />
                    <Route path="/simulados/resultado/:id" element={<SimuladoResultadoPage />} />
                    <Route path="/avaliacoes/:id" element={<AvaliacaoResponderPage />} />
                    <Route path="/avaliacoes/:id/resultado" element={<AvaliacaoResultadoPage />} />
                    <Route path="/historico" element={<HistoricoPage />} />
                    <Route path="/desempenho" element={<DesempenhoPage />} />
                    <Route path="/ranking" element={<RankingPage />} />
                    <Route path="/perfil" element={<PerfilPage />} />
                </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
};

export default ClientRoutes;
