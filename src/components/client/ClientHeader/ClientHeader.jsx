import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { logout, selectUserFoto, selectUserName, setUserView } from '../../../services/redux/authSlice';
import { ehApp } from '../../../services/plataforma';
import { selectIsPremium } from '../../../services/redux/assinaturaSlice';
import { applyColor, applyTheme, corLiberada, getStoredColor, getStoredTheme, themeColors } from '../../../utils/themeMode';
import { ABAS_IFTM } from '../../../utils/processoSeletivoIftm';
import { ABAS_UFU } from '../../../utils/vestibularUfu';
import { outrosExames } from '../../../utils/outrosExames';
import BrandLogo from '../../common/BrandLogo/BrandLogo';
import { PremiumModal } from '../Assinatura/PremiumConvite';
import useOferecePremium from '../Assinatura/useOferecePremium';

const criarLinkAprova = (marca) => ({ href: `https://aprova-${marca.toLowerCase()}.sunsalesystem.com.br/?utm_source=questoesaqui&utm_medium=navbar`, label: `Ir para o Aprova ${marca}` });
const tipoMenuItems = [['IFTM', ABAS_IFTM, 'IF'], ['UFU', ABAS_UFU, 'UFU']].map(([tipo, abas, marca]) => ({
    path: `/provas?tipos=${tipo}`, label: tipo, tipo, aprova: criarLinkAprova(marca), children: [...abas.map((aba) => ({
        path: `/provas?tipos=${tipo}${aba.id === 'provas' ? '' : `&aba=${aba.id}`}`, label: aba.label, icon: aba.icone, tipo, aba: aba.id,
    })), ...(tipo === 'UFU' ? [{ path: '/redacao/ufu', label: 'Treinar redação UFU', icon: 'bi-pen' }] : [])],
}));
const enemProvasItem = { path: '/provas?tipos=ENEM', label: 'Provas do ENEM', icon: 'bi-journal-text', tipo: 'ENEM' };
const enemMenuItem = {
    path: '/enem', label: 'ENEM', aprova: criarLinkAprova('ENEM'), children: [
        { path: '/enem/simular', label: 'Simular o Enem', icon: 'bi-stopwatch' },
        { path: '/enem/como-a-nota-e-calculada', label: 'Como a nota é calculada', icon: 'bi-graph-up' },
        enemProvasItem,
        { path: '/provas?tipos=ENEM&aba=edicoes', label: 'Edições anteriores', icon: 'bi-calendar-event', tipo: 'ENEM', aba: 'edicoes' },
        { path: '/provas?tipos=ENEM&aba=como-funciona', label: 'Como funciona', icon: 'bi-info-circle', tipo: 'ENEM', aba: 'como-funciona' },
        { path: '/sisu/notas-de-corte', label: 'Notas de corte do Sisu', icon: 'bi-mortarboard' },
        { path: '/sisu/comparar', label: 'Compare com o corte do Sisu', icon: 'bi-bullseye' },
        { path: '/sisu/calculadora-enem', label: 'Média para o Sisu', icon: 'bi-calculator' },
        { path: '/redacao/enem', label: 'Treinar redação Enem', icon: 'bi-pen' },
    ],
};
const outrosExamesMenuItem = { path: '/outros-exames', label: 'Outros exames', aprova: criarLinkAprova('OAB'), children: outrosExames };
const provasMenuItem = {
    path: '/provas', label: 'Provas', children: [
        { path: '/provas', label: 'Todas as provas', icon: 'bi-journal-text' },
        { path: '/questoes', label: 'Buscar questões', icon: 'bi-list-check' },
    ],
};

const menuItems = [
    { path: '/', label: 'Início', end: true },
    ...tipoMenuItems,
    enemMenuItem,
    outrosExamesMenuItem,
    provasMenuItem,
    { path: '/materias', label: 'Estude' },
];

const userItems = [
    { path: '/redacao/enem', label: 'Minhas redações Enem', icon: 'bi-pen' },
    { path: '/redacao/ufu', label: 'Minhas redações UFU', icon: 'bi-pen' },
    { path: '/desempenho', label: 'Meu desempenho', icon: 'bi-graph-up' },
    { path: '/historico', label: 'Histórico de respostas', icon: 'bi-clock-history' },
    { path: '/simulados', label: 'Meus simulados', icon: 'bi-stopwatch' },
    { path: '/perfil', label: 'Perfil', icon: 'bi-person' },
];

const ClientHeader = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const activeTipo = location.pathname === '/provas' ? [...tipoMenuItems, enemProvasItem].find((item) => item.tipo === new URLSearchParams(location.search).get('tipos'))?.tipo : undefined;
    const isOutrosExamesActive = outrosExames.some((item) => item.path === location.pathname);
    const isProvasActive = (/^\/(provas|questoes)(\/|$)/.test(location.pathname) || location.pathname === '/praticar') && !activeTipo && !isOutrosExamesActive;
    const activeAba = new URLSearchParams(location.search).get('aba') || 'provas';
    const isEnemActive = activeTipo === 'ENEM' || location.pathname.startsWith('/sisu/') || location.pathname.startsWith('/redacao/enem') || location.pathname.startsWith('/enem/');
    const userName = useSelector(selectUserName);
    const userFoto = useSelector(selectUserFoto);
    const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
    const isAdmin = useSelector((state) => state.auth.isAdmin);
    const isPremium = useSelector(selectIsPremium);
    const assinaturaCarregada = useSelector((state) => state.assinatura.carregada);
    const [theme, setTheme] = useState(() => getStoredTheme());
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const [openNavMenu, setOpenNavMenu] = useState(null);
    const [color, setColor] = useState(() => getStoredColor());
    const [isColorMenuOpen, setIsColorMenuOpen] = useState(false);
    const [isTemaPremiumOpen, setIsTemaPremiumOpen] = useState(false);
    const navMenuRef = useRef(null);
    const colorMenuRef = useRef(null);
    const app = ehApp();
    const oferecePremium = useOferecePremium();

    useEffect(() => {
        if ((!isAuthenticated || assinaturaCarregada) && !corLiberada(color, isPremium)) {
            setColor(applyColor());
        }
    }, [isAuthenticated, assinaturaCarregada, isPremium, color]);

    useEffect(() => {
        if (!isColorMenuOpen) {
            return;
        }
        const onPointerDown = (event) => {
            if (!colorMenuRef.current?.contains(event.target)) {
                setIsColorMenuOpen(false);
            }
        };
        const onKeyDown = (event) => {
            if (event.key === 'Escape') {
                setIsColorMenuOpen(false);
                colorMenuRef.current?.querySelector('button')?.focus();
            }
        };
        document.addEventListener('pointerdown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('pointerdown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [isColorMenuOpen]);

    useEffect(() => {
        if (!openNavMenu) {
            return;
        }
        const onPointerDown = (event) => {
            if (!navMenuRef.current?.contains(event.target)) {
                setOpenNavMenu(null);
            }
        };
        const onKeyDown = (event) => {
            if (event.key === 'Escape') {
                setOpenNavMenu(null);
                navMenuRef.current?.querySelector('button')?.focus();
            }
        };
        document.addEventListener('pointerdown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('pointerdown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [openNavMenu]);

    const closeMenus = () => {
        setIsMenuOpen(false);
        setIsUserMenuOpen(false);
        setOpenNavMenu(null);
        setIsColorMenuOpen(false);
    };

    const switchTheme = (nextTheme) => {
        setTheme(applyTheme(nextTheme));
    };

    const switchColor = (nextColor) => {
        setIsColorMenuOpen(false);
        if (!corLiberada(nextColor, isPremium)) {
            setIsTemaPremiumOpen(true);
            return;
        }
        setColor(applyColor(nextColor));
    };

    const handleAdminView = () => {
        closeMenus();
        dispatch(setUserView(false));
        navigate('/');
    };

    const handleLogout = () => {
        closeMenus();
        dispatch(logout());
        navigate('/');
        toast.success('Até breve!');
    };

    return (
        <header className="client-header bg-body border-bottom shadow-sm">
            <nav className="navbar navbar-expand-lg py-2">
                <div className="container-xl position-relative">
                    <BrandLogo to="/" className="navbar-brand" onClick={closeMenus} />
                    <div className="d-flex flex-wrap flex-lg-nowrap align-items-center gap-2 order-lg-last">
                        {oferecePremium && (
                            <Link to="/planos" className="btn btn-warning d-inline-flex align-items-center gap-2" onClick={closeMenus} aria-label="Conhecer o Premium" title="Conhecer o Premium">
                                <i className="bi bi-gem" aria-hidden="true"></i>
                                <span className="d-none d-sm-inline d-lg-none d-xl-inline">Premium</span>
                            </Link>
                        )}
                        <div ref={colorMenuRef}>
                            <button
                                type="button"
                                className="btn btn-outline-secondary rounded-circle theme-toggle-button d-flex align-items-center justify-content-center"
                                onClick={() => { setIsColorMenuOpen(!isColorMenuOpen); setIsUserMenuOpen(false); }}
                                aria-label="Escolher tema de cores"
                                aria-expanded={isColorMenuOpen}
                                aria-controls="client-color-themes"
                                title="Tema de cores"
                            >
                                <i className="bi bi-palette" aria-hidden="true"></i>
                            </button>
                            {isColorMenuOpen && (
                                <div id="client-color-themes" className="dropdown-menu client-color-menu show shadow position-absolute p-2">
                                    {themeColors.map((item) => (
                                        <button key={item.id} type="button" data-cor={item.id} className={`client-color-option${item.id === color ? ' active' : ''}`} onClick={() => switchColor(item.id)} aria-pressed={item.id === color}>
                                            <span className="client-color-swatch" aria-hidden="true">{item.icone}</span>
                                            <span className="small text-truncate">{!corLiberada(item.id, isPremium) && <i className="bi bi-lock-fill me-1" title="Exclusivo Premium" aria-label="Exclusivo Premium"></i>}{item.nome}</span>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                        <button
                            type="button"
                            className="btn btn-outline-secondary rounded-circle theme-toggle-button d-flex align-items-center justify-content-center"
                            onClick={() => switchTheme(theme === 'dark' ? 'light' : 'dark')}
                            aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
                            title={theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
                        >
                            <i className={`bi ${theme === 'dark' ? 'bi-sun' : 'bi-moon'}`} aria-hidden="true"></i>
                        </button>
                        {isAuthenticated ? (
                            <div className="dropdown">
                                <button type="button" className="btn btn-outline-secondary d-flex align-items-center gap-2" onClick={() => setIsUserMenuOpen(!isUserMenuOpen)} aria-expanded={isUserMenuOpen} aria-label={`Menu de ${userName}`} title={userName}>
                                    {userFoto ? <img src={userFoto} alt="" className="rounded-circle" width="24" height="24" style={{ objectFit: 'cover' }} /> : <i className="bi bi-person-circle" aria-hidden="true"></i>}
                                    <span className="d-none d-sm-inline d-lg-none d-xl-inline text-truncate" style={{ maxWidth: '140px' }}>{userName}</span>
                                    {isPremium && <span className="badge bg-warning text-dark"><i className="bi bi-gem" aria-hidden="true"></i><span className="ms-1 d-lg-none d-xl-inline">Premium</span></span>}
                                    <i className="bi bi-chevron-down small" aria-hidden="true"></i>
                                </button>
                                {isUserMenuOpen && (
                                    <ul className="dropdown-menu client-user-menu show shadow position-absolute">
                                        {userItems.map((item) => (
                                            <li key={item.path}>
                                                <Link to={item.path} className="dropdown-item" onClick={closeMenus}>
                                                    <i className={`bi ${item.icon} me-2`} aria-hidden="true"></i>
                                                    {item.label}
                                                </Link>
                                            </li>
                                        ))}
                                        {!isPremium && !app && (
                                            <li>
                                                <Link to="/planos" className="dropdown-item text-app-primary fw-semibold" onClick={closeMenus}>
                                                    <i className="bi bi-gem me-2" aria-hidden="true"></i>
                                                    Seja Premium
                                                </Link>
                                            </li>
                                        )}
                                        <li><hr className="dropdown-divider" /></li>
                                        {isAdmin && (
                                            <li>
                                                <button type="button" className="dropdown-item" onClick={handleAdminView}>
                                                    <i className="bi bi-speedometer2 me-2" aria-hidden="true"></i>
                                                    Voltar para visão admin
                                                </button>
                                            </li>
                                        )}
                                        <li>
                                            <button type="button" className="dropdown-item" onClick={handleLogout}>
                                                <i className="bi bi-box-arrow-right me-2" aria-hidden="true"></i>
                                                Sair
                                            </button>
                                        </li>
                                    </ul>
                                )}
                            </div>
                        ) : (
                            <Link to="/entrar" className="btn btn-primary">Entrar</Link>
                        )}
                        <button type="button" className={`navbar-toggler${app ? ' d-none' : ''}`} onClick={() => setIsMenuOpen(!isMenuOpen)} aria-label="Abrir menu" aria-expanded={isMenuOpen}>
                            <span className="navbar-toggler-icon"></span>
                        </button>
                    </div>
                    <div className={`collapse navbar-collapse ${isMenuOpen ? 'show' : ''}${app ? ' d-none' : ''}`}>
                        <ul className="navbar-nav me-auto ms-lg-4 gap-lg-1" onClick={closeMenus}>
                            {oferecePremium && (
                                <li className="nav-item d-sm-none">
                                    <NavLink to="/planos" className="nav-link fw-semibold"><i className="bi bi-gem me-2" aria-hidden="true"></i>Conhecer o Premium</NavLink>
                                </li>
                            )}
                            {menuItems.map((item) => {
                                if (item.children) {
                                    const isOpen = openNavMenu === item.path;
                                    const isActive = item === enemMenuItem ? isEnemActive : item === outrosExamesMenuItem ? isOutrosExamesActive : item === provasMenuItem ? isProvasActive : item.tipo === activeTipo || (item.tipo === 'UFU' && location.pathname.startsWith('/redacao/ufu'));
                                    const menuId = `client-${item.label.toLowerCase().replaceAll(' ', '-')}-links`;
                                    return (
                                        <li key={item.path} className="nav-item dropdown" ref={isOpen ? navMenuRef : undefined}>
                                            <button type="button" className={`nav-link dropdown-toggle${isActive ? ' active' : ''}`} aria-expanded={isOpen} aria-controls={menuId} onClick={(event) => { event.stopPropagation(); setOpenNavMenu(isOpen ? null : item.path); setIsUserMenuOpen(false); }}>{item.label}</button>
                                            {isOpen && (
                                                <ul id={menuId} className="dropdown-menu show shadow">
                                                    {item.children.map((child) => { const isChildActive = child.tipo ? child.tipo === activeTipo && (child.aba || 'provas') === activeAba : (location.pathname === child.path && !activeTipo) || (child.path === '/enem/simular' && location.pathname.startsWith('/enem/simular/')) || (child.path === '/redacao/ufu' && location.pathname.startsWith('/redacao/ufu/')); return <li key={child.path}><Link to={child.path} className={`dropdown-item${isChildActive ? ' active' : ''}`} aria-current={isChildActive ? 'page' : undefined}><i className={`bi ${child.icon} me-2`} aria-hidden="true"></i>{child.label}</Link></li>; })}
                                                    {item.aprova && <li><hr className="dropdown-divider" /></li>}
                                                    {item.aprova && <li><a href={item.aprova.href} target="_blank" rel="noopener noreferrer" className="dropdown-item"><i className="bi bi-box-arrow-up-right me-2" aria-hidden="true"></i>{item.aprova.label}</a></li>}
                                                </ul>
                                            )}
                                        </li>
                                    );
                                }
                                return (
                                    <li key={item.path} className="nav-item">
                                        <NavLink to={item.path} end={item.end} className="nav-link">{item.label}</NavLink>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </div>
            </nav>
            <PremiumModal motivo={isTemaPremiumOpen ? 'tema' : null} onClose={() => setIsTemaPremiumOpen(false)} />
        </header>
    );
};

export default ClientHeader;
