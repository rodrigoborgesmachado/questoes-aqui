import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import simuladosEnemApi from '../../../services/apiServices/simuladosEnemApi';
import { selectIsPremium } from '../../../services/redux/assinaturaSlice';
import { anoDaProvaEnem } from '../../../utils/simuladoEnem';

let consultaAnos = null;

// A listagem tem um botão por prova: todos usam a mesma consulta.
const buscarAnos = () => {
    consultaAnos ??= simuladosEnemApi.anos().catch(() => {
        consultaAnos = null;
        return [];
    });
    return consultaAnos;
};

export default function SimuladoLink({ codigoProva, label, cadeado = false, className = 'btn btn-primary' }) {
    const isPremium = useSelector(selectIsPremium);
    const [anos, setAnos] = useState(null);

    useEffect(() => {
        let active = true;
        buscarAnos().then((lista) => active && setAnos(lista));
        return () => { active = false; };
    }, []);

    const ano = anoDaProvaEnem(anos ?? [], codigoProva);
    if (ano) return <Link to={`/enem/simular/${ano}`} className={className}>Simular o Enem</Link>;
    return (
        <Link to={`/simulados/prova/${codigoProva}`} className={`${className} ${anos ? '' : 'invisible'}`}>
            {cadeado && !isPremium && <i className="bi bi-lock-fill me-1" title="Exclusivo Premium" aria-label="Exclusivo Premium"></i>}{label}
        </Link>
    );
}
