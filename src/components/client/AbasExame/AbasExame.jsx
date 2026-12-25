import React from 'react';
import { Link } from 'react-router-dom';
import { abasDoTipo, aprovaDoTipo, atalhosDoTipo } from '../../../utils/abasExame';

const AbasExame = ({ tipo, aba, onChange }) => {
    const abas = abasDoTipo(tipo);
    const atalhos = atalhosDoTipo(tipo);
    const aprova = aprovaDoTipo(tipo);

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
                {aprova && (
                    <li className="nav-item">
                        <a href={aprova.href} target="_blank" rel="noopener noreferrer" className="nav-link text-nowrap">
                            <i className="bi bi-mortarboard me-2" aria-hidden="true"></i>{aprova.label}<i className="bi bi-box-arrow-up-right ms-2" aria-hidden="true"></i>
                        </a>
                    </li>
                )}
            </ul>
            {atalhos.length > 0 && (
                <nav className="card border-0 shadow-sm mb-4" aria-label={`Atalhos de ${tipo}`}>
                    <div className="card-body d-flex flex-wrap gap-2 py-3">
                        {atalhos.map((item) => (
                            <Link key={item.path} to={item.path} className={`btn btn-sm ${item.principal ? 'btn-primary' : 'btn-outline-secondary'}`}>
                                <i className={`bi ${item.icone} me-2`} aria-hidden="true"></i>{item.label}
                            </Link>
                        ))}
                    </div>
                </nav>
            )}
        </>
    );
};

export default AbasExame;
