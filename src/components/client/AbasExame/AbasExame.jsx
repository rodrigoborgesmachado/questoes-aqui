import React from 'react';
import { Link } from 'react-router-dom';
import { abasDoTipo, atalhosDoTipo } from '../../../utils/abasExame';

const AbasExame = ({ tipo, aba, onChange }) => {
    const abas = abasDoTipo(tipo);
    const atalhos = atalhosDoTipo(tipo);

    if (abas.length === 0) {
        return null;
    }

    return (
        <>
            <ul className="nav nav-tabs flex-nowrap overflow-x-auto overflow-y-hidden mb-4">
                {abas.map((item) => (
                    <li key={item.id} className="nav-item">
                        <button type="button" className={`nav-link text-nowrap ${aba === item.id ? 'active' : ''}`} aria-current={aba === item.id ? 'page' : undefined} onClick={() => onChange(item.id)}>
                            <i className={`bi ${item.icone} me-2`} aria-hidden="true"></i>{item.label}
                        </button>
                    </li>
                ))}
            </ul>
            {atalhos.length > 0 && (
                <nav className="d-flex flex-wrap gap-2 mb-4" aria-label={`Atalhos de ${tipo}`}>
                    {atalhos.map((item) => (item.href ? (
                        <a key={item.href} href={item.href} target="_blank" rel="noopener noreferrer" className="btn btn-outline-primary btn-sm">
                            <i className={`bi ${item.icone} me-2`} aria-hidden="true"></i>{item.label}<i className="bi bi-box-arrow-up-right ms-2" aria-hidden="true"></i>
                        </a>
                    ) : (
                        <Link key={item.path} to={item.path} className={`btn btn-sm ${item.principal ? 'btn-primary' : 'btn-outline-secondary'}`}>
                            <i className={`bi ${item.icone} me-2`} aria-hidden="true"></i>{item.label}
                        </Link>
                    )))}
                </nav>
            )}
        </>
    );
};

export default AbasExame;
