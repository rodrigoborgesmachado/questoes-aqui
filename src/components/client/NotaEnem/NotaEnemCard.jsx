import React from 'react';
import { Link } from 'react-router-dom';
import { formatarNota, LINGUAS } from '../../../utils/simuladoEnem';

const NotaEnemCard = ({ nota }) => (
    <div className="card border-0 shadow-sm mt-3">
        <div className="card-body p-4">
            <h2 className="h5 mb-1">Nota estimada no Enem</h2>
            <p className="small text-body-secondary mb-3">
                Calculada pela TRI com os parâmetros do Inep{nota.lingua ? ` · Língua estrangeira: ${LINGUAS[nota.lingua]}` : ''}. Questões não respondidas contam como erro. <Link to="/enem/como-a-nota-e-calculada">Veja como a nota é calculada</Link>.
            </p>
            <div className="row g-3">
                {nota.areas.map((area) => (
                    <div key={area.area} className="col-sm-6">
                        <div className="border rounded-3 p-3 h-100">
                            <div className="small text-body-secondary">{area.nome}</div>
                            <div className="fs-3 fw-semibold">
                                {formatarNota(area.nota)}
                                {area.margem != null && <span className="fs-6 fw-normal text-body-secondary ms-1">± {formatarNota(area.margem)}</span>}
                            </div>
                            <div className="small text-body-secondary">{area.acertos} de {area.questoes} acertos</div>
                            {area.aproximada && (
                                <div className="small text-warning-emphasis mt-2">
                                    <i className="bi bi-exclamation-triangle me-1" aria-hidden="true"></i>
                                    Nota aproximada. {area.avisos.join(' ')}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    </div>
);

export default NotaEnemCard;
