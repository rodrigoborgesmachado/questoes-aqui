import React from 'react';

export const KpiCard = ({ label, value, trend, note }) => (
    <div className="col-sm-6 col-xl-3">
        <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
                <span className="text-body-secondary small">{label}</span>
                <strong className="d-block fs-3">{value}</strong>
                {trend}
                {note && <span className="d-block text-body-secondary small">{note}</span>}
            </div>
        </div>
    </div>
);

export const ChartCard = ({ title, description, children }) => (
    <div className="card border-0 shadow-sm h-100">
        <div className="card-body">
            <h2 className="h5 mb-1">{title}</h2>
            <p className="text-body-secondary small">{description}</p>
            {children}
        </div>
    </div>
);
