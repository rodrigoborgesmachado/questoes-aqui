import React from 'react';
import { premiumVantagens } from '../../../utils/premiumVantagens';

const PremiumVantagens = ({ columns = 'col-sm-6' }) => (
    <ul className="list-unstyled row g-3 text-start mb-0">
        {premiumVantagens.map((item) => (
            <li key={item.title} className={`${columns} d-flex gap-2`}>
                <i className={`bi ${item.icon} text-app-primary`} aria-hidden="true"></i>
                <span className="small">
                    <strong className="d-block">{item.title}</strong>
                    <span className="text-body-secondary">{item.text}</span>
                </span>
            </li>
        ))}
    </ul>
);

export default PremiumVantagens;
