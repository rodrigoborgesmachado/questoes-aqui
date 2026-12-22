import { ehApp } from '../../../services/plataforma.js';
import { outrosExames } from '../../../utils/outrosExames.js';

export const MAIS_PATHS = ['/mais', '/materias', '/sobre', '/privacidade', '/termos', '/contato', '/ranking', '/planos', '/enem/como-a-nota-e-calculada'];

const inicio = { path: '/', label: 'Início', icon: 'bi-house', isActive: (path) => path === '/' };
const provas = { path: '/provas', label: 'Provas', icon: 'bi-journal-text', isActive: (path) => path === '/provas' || path.startsWith('/provas/') };
const questoes = { path: '/questoes', label: 'Questões', icon: 'bi-list-check', isActive: (path) => path === '/questoes' || path.startsWith('/questoes/') || path === '/praticar' };
const simulados = { path: '/simulados', label: 'Simulados', icon: 'bi-stopwatch', isActive: (path) => path === '/simulados' || path.startsWith('/simulados/') || path.startsWith('/enem/simular') };
const sisu = { path: '/sisu/notas-de-corte', label: 'Sisu', icon: 'bi-mortarboard', isActive: (path) => path.startsWith('/sisu/') };
const mais = { path: '/mais', label: 'Mais', icon: 'bi-three-dots', isActive: (path) => MAIS_PATHS.includes(path) || path.startsWith('/redacao/') };

export const getBottomNavItems = (isAuthenticated) => [inicio, provas, questoes, isAuthenticated ? simulados : sisu, mais];

export const isFocusPath = (path) => path.startsWith('/simulados/prova/') || /^\/enem\/simular\/[^/]+\/[^/]+\/[^/]+$/.test(path) || /^\/avaliacoes\/[^/]+$/.test(path);

export const getMaisGroups = (isAuthenticated) => [
    {
        title: 'Estudar',
        links: [{ path: '/enem/simular', label: 'Simular o Enem', icon: 'bi-stopwatch' }, { path: '/enem/como-a-nota-e-calculada', label: 'Como a nota do Enem é calculada', icon: 'bi-graph-up' }, { path: '/materias', label: 'Matérias e temas', icon: 'bi-diagram-3' }, { path: '/redacao/enem', label: 'Treinar redação Enem', icon: 'bi-pen' }, { path: '/redacao/ufu', label: 'Treinar redação UFU', icon: 'bi-pen' }],
    },
    {
        title: 'Provas por tipo',
        links: [...['ENEM', 'IFTM', 'UFU'].map((tipo) => ({ path: `/provas?tipos=${tipo}`, label: tipo, icon: 'bi-journal-bookmark' })), ...outrosExames],
    },
    {
        title: 'Sisu',
        links: [
            ...(isAuthenticated ? [{ path: '/sisu/notas-de-corte', label: 'Notas de corte', icon: 'bi-mortarboard' }] : []),
            { path: '/sisu/comparar', label: 'Compare com o corte do Sisu', icon: 'bi-bullseye' },
            { path: '/sisu/calculadora-enem', label: 'Média para o Sisu', icon: 'bi-calculator' },
        ],
    },
    ...(isAuthenticated ? [] : [{
        title: 'Sua conta',
        links: [{ path: '/entrar', label: 'Entrar', icon: 'bi-box-arrow-in-right' }, { path: '/criar-conta', label: 'Criar conta', icon: 'bi-person-plus' }],
    }]),
    {
        title: 'A plataforma',
        links: [
            ...(ehApp() ? [] : [{ path: '/planos', label: 'Planos Premium', icon: 'bi-gem' }]),
            { path: '/sobre', label: 'Sobre', icon: 'bi-info-circle' },
            { path: '/privacidade', label: 'Privacidade', icon: 'bi-shield-lock' },
            { path: '/termos', label: 'Termos', icon: 'bi-file-text' },
            { path: '/contato', label: 'Contato', icon: 'bi-envelope' },
            { href: 'https://www.tabuadadivertida.com/?utm_source=questoesaqui&utm_medium=app', label: 'Tabuada Divertida', icon: 'bi-box-arrow-up-right' },
        ],
    },
];
