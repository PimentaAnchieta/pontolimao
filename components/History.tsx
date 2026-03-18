import React, { useState, useEffect } from 'react';
import { getRecentPunches } from '../services/googleSheetsService';
import { HistoryPunch, PunchType } from '../types';
import Card from './shared/Card';
import Loader from './shared/Loader';

const punchTypeToLabel: Record<string, string> = {
  'Entrada': 'ENTRADA',
  'Saída Almoço': 'ALMOÇO',
  'Entrada Almoço': 'VOLTA ALMOÇO',
  'Saída': 'SAÍDA',
};

const History: React.FC = () => {
  const [history, setHistory] = useState<HistoryPunch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const data = await getRecentPunches();
        setHistory(data);
      } catch (err: any) {
        setError('Falha ao carregar o histórico. Verifique a conexão.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  if (loading) {
    return (
      <Card className="flex flex-col items-center gap-4">
        <Loader />
        <p>Carregando histórico...</p>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <h3 className="text-2xl font-bold mb-6 text-center text-red-500">Histórico Recente (Últimas 200 Batidas)</h3>
      
      {error && <p className="bg-red-500/20 text-red-300 border border-red-500/30 p-3 rounded-md mb-4 text-center">{error}</p>}
      
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-700 text-slate-400 text-sm uppercase tracking-wider">
              <th className="py-3 px-4">Colaborador</th>
              <th className="py-3 px-4">Função</th>
              <th className="py-3 px-4">Data</th>
              <th className="py-3 px-4 text-right">Hora</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {history.length > 0 ? (
              history.map((punch, index) => (
                <tr key={index} className="hover:bg-slate-800/50 transition-colors">
                  <td className="py-3 px-4 font-medium text-slate-200">{punch.employee}</td>
                  <td className="py-3 px-4">
                    <span className="text-xs font-bold px-2 py-1 rounded bg-slate-700 text-slate-300">
                      {punchTypeToLabel[punch.type] || punch.type}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-400 text-sm">{punch.date}</td>
                  <td className="py-3 px-4 text-right font-mono text-red-400">{punch.time}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="py-8 text-center text-slate-500">
                  Nenhuma batida encontrada no histórico.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

export default History;
