import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import ConfirmModal from '../../common/Modals/ConfirmModal/ConfirmModal';
import PremiumConvite from './PremiumConvite';
import assinaturasApi from '../../../services/apiServices/assinaturasApi';
import { setAssinatura } from '../../../services/redux/assinaturaSlice';
import { setLoading } from '../../../services/redux/loadingSlice';
import { putDateOnPatternOnlyDate } from '../../../utils/functions';

const AssinaturaCard = () => {
    const dispatch = useDispatch();
    const assinatura = useSelector((state) => state.assinatura.dados);
    const carregada = useSelector((state) => state.assinatura.carregada);
    const isAdmin = useSelector((state) => state.auth.isAdmin);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);

    if (!carregada || (isAdmin && !assinatura?.active)) {
        return null;
    }

    const handleCancelar = async () => {
        setIsConfirmOpen(false);
        dispatch(setLoading(true));
        try {
            const response = await assinaturasApi.cancelar();
            if (!response.success) {
                toast.error(response.message || 'Não foi possível cancelar a renovação.');
                return;
            }
            dispatch(setAssinatura(response.object));
            toast.success('Renovação automática cancelada.');
        } catch {
            toast.error('Não foi possível cancelar a renovação.');
        } finally {
            dispatch(setLoading(false));
        }
    };

    const recorrencia = assinatura?.recurring;

    return (
        <div className="card border-0 shadow-sm mb-4">
            <div className="card-body">
                <h2 className="h5 mb-3"><i className="bi bi-gem text-app-primary me-2" aria-hidden="true"></i>Assinatura</h2>
                {assinatura?.active ? (
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                        <div>
                            <strong>Premium{assinatura.offername ? ` ${assinatura.offername}` : ''}</strong>
                            {assinatura.expiresat && <span className="d-block small text-body-secondary">Acesso até {putDateOnPatternOnlyDate(assinatura.expiresat)}</span>}
                            <span className="d-block small text-body-secondary">
                                {recorrencia ? `Renovação automática${recorrencia.nextduedate ? ` em ${putDateOnPatternOnlyDate(recorrencia.nextduedate)}` : ''}` : 'Renovação automática desligada'}
                            </span>
                        </div>
                        <div className="d-flex flex-wrap gap-2">
                            {recorrencia?.pendingcheckouturl && <a href={recorrencia.pendingcheckouturl} className="btn btn-primary btn-sm">Pagar renovação</a>}
                            {recorrencia && <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => setIsConfirmOpen(true)}>Cancelar renovação</button>}
                        </div>
                    </div>
                ) : (
                    <PremiumConvite motivo="limite" compacto />
                )}
            </div>
            <ConfirmModal
                isOpen={isConfirmOpen}
                title="Cancelar renovação"
                message={`Deseja cancelar a renovação automática? Você continua Premium${assinatura?.expiresat ? ` até ${putDateOnPatternOnlyDate(assinatura.expiresat)}` : ' até o fim do período pago'}.`}
                yesLabel="Cancelar renovação"
                noLabel="Manter"
                onYes={handleCancelar}
                onNo={() => setIsConfirmOpen(false)}
            />
        </div>
    );
};

export default AssinaturaCard;
