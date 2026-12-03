import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import adminApi from '../../../services/apiServices/adminApi';
import resultadosTabuadaDivertidaApi from '../../../services/apiServices/resultadosTabuadaDivertidaApi';
import { setLoading } from '../../../services/redux/loadingSlice';
import ColumnChart from '../../../components/admin/Charts/ColumnChart';
import { BarList } from '../../../components/admin/Charts/BarList';
import { ChartCard, KpiCard } from '../../../components/admin/DashboardCards/DashboardCards';
import { putDateOnPattern } from '../../../utils/functions';

const periodos = [7, 14, 30];
const numberFormatter = new Intl.NumberFormat('pt-BR');

const safeList = (list) => (Array.isArray(list) ? list : []);
const formatNumber = (value) => numberFormatter.format(Number(value || 0));
const toDateKey = (value) => String(value || '').slice(0, 10);
const toBarItems = (list) => safeList(list).map((item) => ({ label: item.descricao || '(sem nome)', value: item.valor }));

const buildDays = (dataReferencia, quantidade) => {
    const [year, month, day] = toDateKey(dataReferencia).split('-').map(Number);
    const reference = year ? new Date(Date.UTC(year, month - 1, day)) : new Date();

    return Array.from({ length: quantidade }, (_, index) => {
        const date = new Date(reference);
        date.setUTCDate(date.getUTCDate() - (quantidade - 1 - index));
        const key = date.toISOString().slice(0, 10);
        return { key, label: `${key.slice(8, 10)}/${key.slice(5, 7)}` };
    });
};

const EmptyText = ({ children }) => <p className="text-body-secondary mb-0">{children}</p>;

const DashboardTabuadaDivertidaPage = () => {
    const dispatch = useDispatch();
    const [dias, setDias] = useState(30);
    const [dados, setDados] = useState({});
    const [ranking, setRanking] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            dispatch(setLoading(true));
            try {
                const response = await adminApi.getTabuadaDivertida({ dias });
                setDados(response.object || {});
            } catch {
                toast.error('Erro ao buscar os dados');
            } finally {
                dispatch(setLoading(false));
            }
        };
        fetchData();
    }, [dias, dispatch]);

    useEffect(() => {
        resultadosTabuadaDivertidaApi.getRanking({ top: 10 })
            .then((response) => setRanking(safeList(response.object).slice(0, 10)))
            .catch(() => toast.error('Erro ao buscar o ranking'));
    }, []);

    const partidasPorDia = new Map(safeList(dados.partidasDates).map((item) => [toDateKey(item.date), item]));
    const diasGrafico = buildDays(dados.dataReferencia, dias).map((dia) => {
        const partidas = partidasPorDia.get(dia.key) || {};
        return { label: dia.label, primary: Number(partidas.tabuada || 0), secondary: Number(partidas.jogos || 0) };
    });
    const ultimasPartidas = safeList(dados.ultimasPartidas);

    return (
        <div className="container-fluid py-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <div>
                    <h1 className="h3 mb-1">Dashboard Tabuada Divertida</h1>
                    <p className="text-body-secondary mb-0">Partidas da tabuada e dos jogos do Tabuada Divertida.</p>
                </div>
                <div className="btn-group btn-group-sm" role="group" aria-label="Período">
                    {periodos.map((periodo) => (
                        <button key={periodo} type="button" className={`btn ${dias === periodo ? 'btn-primary' : 'btn-outline-secondary'}`} aria-pressed={dias === periodo} onClick={() => setDias(periodo)}>
                            {periodo} dias
                        </button>
                    ))}
                </div>
            </div>

            <div className="row g-3 mb-4">
                <KpiCard label="Partidas hoje" value={formatNumber(dados.partidasHoje)} note={`${formatNumber(dados.partidas7Dias)} nos últimos 7 dias`} />
                <KpiCard label="Partidas nos últimos 30 dias" value={formatNumber(dados.partidas30Dias)} note={`${formatNumber(dados.partidasTotal)} no histórico`} />
                <KpiCard label={`Jogadores nos últimos ${dias} dias`} value={formatNumber(dados.jogadores)} note="nomes distintos informados" />
                <KpiCard label={`Acerto na tabuada (${dias} dias)`} value={`${Math.round(Number(dados.taxaAcerto || 0))}%`} note={`tempo médio de ${Math.round(Number(dados.tempoMedio || 0))}s por partida`} />
            </div>

            <div className="mb-4">
                <ChartCard title="Partidas por dia" description={`Tabuada e jogos nos últimos ${dias} dias.`}>
                    <ColumnChart items={diasGrafico} primaryLabel="Tabuada" secondaryLabel="Jogos" />
                </ChartCard>
            </div>

            <div className="row g-3 mb-4">
                <div className="col-xl-6">
                    <ChartCard title="Partidas por tipo de tabuada" description={`Operações jogadas nos últimos ${dias} dias.`}>
                        {safeList(dados.partidasPorTipo).length > 0 ? <BarList items={toBarItems(dados.partidasPorTipo)} /> : <EmptyText>Nenhuma partida no período.</EmptyText>}
                    </ChartCard>
                </div>
                <div className="col-xl-6">
                    <ChartCard title="Partidas por jogo" description={`Jogos mais jogados nos últimos ${dias} dias.`}>
                        {safeList(dados.partidasPorJogo).length > 0 ? <BarList items={toBarItems(dados.partidasPorJogo)} /> : <EmptyText>Nenhuma partida no período.</EmptyText>}
                    </ChartCard>
                </div>
            </div>

            <div className="row g-3 mb-4">
                <div className="col-xl-6">
                    <ChartCard title="Jogadores mais ativos" description={`Nomes com mais partidas nos últimos ${dias} dias.`}>
                        {safeList(dados.jogadoresMaisAtivos).length > 0 ? <BarList items={toBarItems(dados.jogadoresMaisAtivos)} /> : <EmptyText>Nenhuma partida no período.</EmptyText>}
                    </ChartCard>
                </div>
                <div className="col-xl-6">
                    <ChartCard title="Ranking da tabuada" description="As 10 maiores pontuações de todos os tempos.">
                        {ranking.length > 0 ? (
                            <div className="table-responsive">
                                <table className="table table-hover align-middle mb-0">
                                    <thead>
                                        <tr>
                                            <th scope="col">#</th>
                                            <th scope="col">Nome</th>
                                            <th scope="col">Tipo</th>
                                            <th scope="col" className="text-end">Pontos</th>
                                            <th scope="col" className="text-end">Tempo</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {ranking.map((item, index) => (
                                            <tr key={`${item.nome}-${item.tipo}-${index}`}>
                                                <td>{index + 1}</td>
                                                <td>{item.nome}</td>
                                                <td>{item.tipo} <span className="text-body-secondary small">({item.quantidade})</span></td>
                                                <td className="text-end">{formatNumber(item.pontuacao)}</td>
                                                <td className="text-end">{item.tempo}s</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <EmptyText>Nenhum resultado no ranking.</EmptyText>
                        )}
                    </ChartCard>
                </div>
            </div>

            <ChartCard title="Últimas partidas" description="As 10 partidas registradas mais recentemente.">
                {ultimasPartidas.length > 0 ? (
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead>
                                <tr>
                                    <th scope="col">Data</th>
                                    <th scope="col">Nome</th>
                                    <th scope="col">Partida</th>
                                    <th scope="col" className="text-end">Pontos</th>
                                    <th scope="col" className="text-end">Acertos</th>
                                    <th scope="col" className="text-end">Tempo</th>
                                </tr>
                            </thead>
                            <tbody>
                                {ultimasPartidas.map((item, index) => (
                                    <tr key={`${item.origem}-${item.created}-${index}`}>
                                        <td className="text-nowrap">{putDateOnPattern(item.created)}</td>
                                        <td>{item.nome}</td>
                                        <td><span className="badge text-bg-light border me-1">{item.origem}</span>{item.descricao}</td>
                                        <td className="text-end">{item.pontuacao != null ? formatNumber(item.pontuacao) : '-'}</td>
                                        <td className="text-end">{item.acertos != null ? `${item.acertos}/${item.total ?? '-'}` : '-'}</td>
                                        <td className="text-end">{item.tempo != null ? `${item.tempo}s` : '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <EmptyText>Nenhuma partida registrada.</EmptyText>
                )}
            </ChartCard>
        </div>
    );
};

export default DashboardTabuadaDivertidaPage;
