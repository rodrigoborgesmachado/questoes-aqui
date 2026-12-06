import { createSlice } from '@reduxjs/toolkit';
import { logout } from './authSlice';
import { LIMITE_DIARIO_PADRAO } from '../../utils/assinatura';

const initialState = {
    carregada: false,
    dados: null,
    respondidasHoje: null,
    limite: LIMITE_DIARIO_PADRAO,
};

const assinaturaSlice = createSlice({
    name: 'assinatura',
    initialState,
    reducers: {
        setAssinatura: (state, action) => {
            state.carregada = true;
            state.dados = action.payload || null;
        },
        setLimiteDiario: (state, action) => {
            state.respondidasHoje = action.payload?.respondidasHoje ?? null;
            state.limite = action.payload?.limite || LIMITE_DIARIO_PADRAO;
        },
        registrarRespondida: (state) => {
            if (state.respondidasHoje !== null) {
                state.respondidasHoje += 1;
            }
        },
    },
    extraReducers: (builder) => {
        builder.addCase(logout, () => initialState);
    },
});

export const { setAssinatura, setLimiteDiario, registrarRespondida } = assinaturaSlice.actions;
export const selectIsPremium = (state) => Boolean(state.auth.isAdmin || state.assinatura.dados?.active);
export default assinaturaSlice.reducer;
