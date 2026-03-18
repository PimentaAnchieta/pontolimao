import React, { useState, useEffect, useMemo } from 'react';
import { 
  getEmployees, 
  getWorkedHours, 
  addEmployee, 
  deleteEmployee, 
  getPunchesForEmployee, 
  updatePunch, 
  deletePunch 
} from '../services/googleSheetsService';
import { WorkedHours, PunchRecord } from '../types';
import Card from './shared/Card';
import Loader from './shared/Loader';
import { Users, Clock, Plus, Trash2, Pencil, Eraser, ChevronLeft, Save, X, LogOut } from 'lucide-react';

type DashboardView = 'main' | 'employees' | 'timeChange';

const Dashboard: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  
  const [currentView, setCurrentView] = useState<DashboardView>('main');
  const [employees, setEmployees] = useState<string[]>([]);
  const [workedHours, setWorkedHours] = useState<WorkedHours[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Employee Management State
  const [newEmployeeName, setNewEmployeeName] = useState('');
  const [isAddingEmployee, setIsAddingEmployee] = useState(false);
  const [deletingName, setDeletingName] = useState<string | null>(null);

  // Time Change State
  const [selectedEmployee, setSelectedEmployee] = useState<string>('');
  const [employeePunches, setEmployeePunches] = useState<PunchRecord[]>([]);
  const [loadingPunches, setLoadingPunches] = useState(false);
  const [editingPunch, setEditingPunch] = useState<PunchRecord | null>(null);
  const [editTime, setEditTime] = useState('');

  useEffect(() => {
    // Authentication is now transient (lost on unmount/screen change)
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [fetchedEmployees, fetchedHours] = await Promise.all([
        getEmployees(),
        getWorkedHours(),
      ]);
      setEmployees(fetchedEmployees);
      setWorkedHours(fetchedHours);
    } catch (err: any) {
      setError(`Erro ao carregar dados: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    }
  }, [isAuthenticated]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'Pimenta1') {
      setIsAuthenticated(true);
      setAuthError('');
    } else {
      setAuthError('Senha incorreta.');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentView('main');
  };

  const handleAddEmployee = async () => {
    if (!newEmployeeName.trim()) return;
    try {
      setIsAddingEmployee(true);
      await addEmployee(newEmployeeName.trim());
      setNewEmployeeName('');
      await fetchData();
    } catch (err: any) {
      alert(`Erro ao adicionar: ${err.message}`);
    } finally {
      setIsAddingEmployee(false);
    }
  };

  const handleDeleteEmployee = async (name: string) => {
    if (!window.confirm(`Tem certeza que deseja excluir ${name}?`)) return;
    try {
      setDeletingName(name);
      const success = await deleteEmployee(name);
      if (success) {
        await fetchData();
      } else {
        alert('Colaborador não encontrado na planilha. Verifique se o nome na aba "Colaboradores" está correto.');
      }
    } catch (err: any) {
      alert(`Erro ao excluir: ${err.message}`);
    } finally {
      setDeletingName(null);
    }
  };

  const handleSelectEmployeeForPunches = async (name: string) => {
    setSelectedEmployee(name);
    try {
      setLoadingPunches(true);
      const punches = await getPunchesForEmployee(name);
      setEmployeePunches(punches);
    } catch (err: any) {
      alert(`Erro ao buscar batidas: ${err.message}`);
    } finally {
      setLoadingPunches(false);
    }
  };

  const handleUpdatePunch = async () => {
    if (!editingPunch) return;
    try {
      await updatePunch(editingPunch.id, editingPunch.col, editTime);
      setEditingPunch(null);
      await handleSelectEmployeeForPunches(selectedEmployee);
    } catch (err: any) {
      alert(`Erro ao atualizar: ${err.message}`);
    }
  };

  const handleDeletePunch = async (punch: PunchRecord) => {
    if (!window.confirm(`Deseja realmente apagar esta batida (${punch.type} - ${punch.time})?`)) return;
    try {
      await deletePunch(punch.id, punch.col);
      await handleSelectEmployeeForPunches(selectedEmployee);
    } catch (err: any) {
      alert(`Erro ao apagar: ${err.message}`);
    }
  };

  if (!isAuthenticated) {
    return (
      <Card className="w-full max-w-sm mx-auto">
        <h3 className="text-2xl font-bold mb-6 text-center text-red-500">Acesso Restrito</h3>
        <form onSubmit={handleLogin}>
          <div className="mb-4">
            <label className="block mb-2 text-sm font-medium text-slate-300">Senha</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-white text-sm rounded-lg focus:ring-2 focus:ring-red-500 block w-full p-2.5"
              required
            />
          </div>
          {authError && <p className="text-red-400 text-sm text-center mb-4">{authError}</p>}
          <button type="submit" className="w-full p-2.5 text-white bg-red-600 hover:bg-red-500 font-medium rounded-lg text-sm transition-colors">
            Entrar
          </button>
        </form>
      </Card>
    );
  }

  if (loading) return <Card className="flex flex-col items-center gap-4"><Loader /><p>Carregando...</p></Card>;

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <div className="flex justify-end">
        <button 
          onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-400 hover:text-red-400 transition-colors bg-slate-800/50 rounded-lg border border-slate-700 hover:border-red-500/30"
        >
          <LogOut className="w-4 h-4" />
          Sair do Painel
        </button>
      </div>

      {currentView === 'main' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <button 
            onClick={() => setCurrentView('employees')}
            className="group p-8 bg-gray-900/80 border border-slate-700 rounded-2xl hover:border-red-500/50 transition-all duration-300 flex flex-col items-center gap-4 shadow-xl"
          >
            <div className="p-4 bg-red-500/10 rounded-full group-hover:bg-red-500/20 transition-colors">
              <Users className="w-12 h-12 text-red-500" />
            </div>
            <span className="text-xl font-bold text-slate-200">Colaboradores</span>
            <p className="text-slate-400 text-center text-sm">Gerencie a lista de funcionários (incluir/excluir)</p>
          </button>

          <button 
            onClick={() => setCurrentView('timeChange')}
            className="group p-8 bg-gray-900/80 border border-slate-700 rounded-2xl hover:border-red-500/50 transition-all duration-300 flex flex-col items-center gap-4 shadow-xl"
          >
            <div className="p-4 bg-red-500/10 rounded-full group-hover:bg-red-500/20 transition-colors">
              <Clock className="w-12 h-12 text-red-500" />
            </div>
            <span className="text-xl font-bold text-slate-200">Mudança de Horário</span>
            <p className="text-slate-400 text-center text-sm">Edite ou apague batidas de ponto específicas</p>
          </button>
        </div>
      )}

      {currentView === 'employees' && (
        <Card className="relative">
          <button onClick={() => setCurrentView('main')} className="absolute top-4 left-4 p-2 text-slate-400 hover:text-white transition-colors">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h3 className="text-2xl font-bold mb-8 text-center text-red-500">Gerenciar Colaboradores</h3>
          
          <div className="flex gap-2 mb-8">
            <input 
              type="text" 
              placeholder="Nome do novo colaborador"
              value={newEmployeeName}
              onChange={(e) => setNewEmployeeName(e.target.value)}
              className="flex-grow bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5 focus:ring-2 focus:ring-red-500"
            />
            <button 
              onClick={handleAddEmployee}
              disabled={isAddingEmployee}
              className="bg-red-600 hover:bg-red-500 text-white p-2.5 rounded-lg flex items-center gap-2 disabled:opacity-50"
            >
              <Plus className="w-5 h-5" />
              <span className="hidden sm:inline">Incluir</span>
            </button>
          </div>

          <div className="space-y-3">
            {employees.map(emp => (
              <div key={emp} className="flex items-center justify-between p-4 bg-slate-800/50 border border-slate-700 rounded-xl hover:border-slate-600 transition-colors">
                <span className="font-medium text-slate-200">{emp}</span>
                <button 
                  onClick={() => handleDeleteEmployee(emp)}
                  disabled={deletingName === emp}
                  className="p-2 text-slate-400 hover:text-red-500 transition-colors disabled:opacity-50"
                  title="Excluir Colaborador"
                >
                  {deletingName === emp ? (
                    <div className="w-5 h-5 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Trash2 className="w-5 h-5" />
                  )}
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {currentView === 'timeChange' && (
        <Card className="relative">
          <button onClick={() => setCurrentView('main')} className="absolute top-4 left-4 p-2 text-slate-400 hover:text-white transition-colors">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h3 className="text-2xl font-bold mb-8 text-center text-red-500">Mudança de Horário</h3>

          <div className="mb-8">
            <label className="block mb-2 text-sm font-medium text-slate-400">Selecione o Colaborador</label>
            <select 
              value={selectedEmployee}
              onChange={(e) => handleSelectEmployeeForPunches(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-2.5 focus:ring-2 focus:ring-red-500"
            >
              <option value="">Escolha um nome...</option>
              {employees.map(emp => <option key={emp} value={emp}>{emp}</option>)}
            </select>
          </div>

          {loadingPunches ? (
            <div className="flex justify-center py-8"><Loader /></div>
          ) : selectedEmployee && (
            <div className="space-y-4">
              <h4 className="text-slate-400 text-sm font-mono uppercase tracking-wider">Últimas 20 batidas</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-700 text-slate-500 text-xs uppercase">
                      <th className="py-3 px-2">Data</th>
                      <th className="py-3 px-2">Tipo</th>
                      <th className="py-3 px-2">Hora</th>
                      <th className="py-3 px-2 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {employeePunches.map((punch, idx) => (
                      <tr key={idx} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                        <td className="py-3 px-2 text-slate-300">{punch.date}</td>
                        <td className="py-3 px-2">
                          <span className="px-2 py-0.5 rounded-full bg-slate-700 text-[10px] text-slate-300">
                            {punch.type}
                          </span>
                        </td>
                        <td className="py-3 px-2 font-mono text-red-400">{punch.time}</td>
                        <td className="py-3 px-2 text-right space-x-2">
                          <button 
                            onClick={() => {
                              setEditingPunch(punch);
                              setEditTime(punch.time);
                            }}
                            className="p-1.5 text-slate-400 hover:text-blue-400 transition-colors"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDeletePunch(punch)}
                            className="p-1.5 text-slate-400 hover:text-red-500 transition-colors"
                          >
                            <Eraser className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {employeePunches.length === 0 && (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-slate-500 italic">Nenhuma batida encontrada.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Edit Modal */}
      {editingPunch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <Card className="w-full max-w-sm border-red-500/30 shadow-2xl shadow-red-500/10">
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-xl font-bold text-slate-200">Editar Horário</h4>
              <button onClick={() => setEditingPunch(null)} className="text-slate-400 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <p className="text-xs text-slate-500 uppercase mb-1">Colaborador</p>
                <p className="text-slate-200 font-medium">{selectedEmployee}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-500 uppercase mb-1">Data</p>
                  <p className="text-slate-200">{editingPunch.date}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase mb-1">Tipo</p>
                  <p className="text-slate-200">{editingPunch.type}</p>
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-500 uppercase mb-1">Novo Horário (HH:mm)</label>
                <input 
                  type="time" 
                  value={editTime}
                  onChange={(e) => setEditTime(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-3 text-2xl font-mono text-center focus:ring-2 focus:ring-red-500"
                />
              </div>
              
              <div className="flex gap-3 pt-4">
                <button 
                  onClick={() => setEditingPunch(null)}
                  className="flex-1 p-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleUpdatePunch}
                  className="flex-1 p-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg flex items-center justify-center gap-2 transition-colors"
                >
                  <Save className="w-5 h-5" />
                  Salvar
                </button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default Dashboard;