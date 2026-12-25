import tiposProva from '../pages/client/Provas/ProvasPage/tiposProva.js';
import { tipoPath } from './slug.js';

const OUTROS_EXAMES = ['ITA', 'Fuvest', 'OAB', 'CFC', 'CPA'];

export const outrosExames = OUTROS_EXAMES.map((descricao) => ({ path: tipoPath(descricao), label: descricao, icon: tiposProva.find((tipo) => tipo.descricao === descricao)?.icone }));
